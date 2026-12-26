package main

import (
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"net/mail"
	"net/url"
	"os"
	"strings"
	"time"

	"github.com/resend/resend-go/v4"
	"golang.org/x/crypto/bcrypt"
)

const passwordResetLifetime = 30 * time.Minute

func initializePasswordReset(db *sql.DB) error {
	_, err := db.Exec(`
		CREATE TABLE IF NOT EXISTS password_reset_tokens (
			token_hash TEXT PRIMARY KEY,
			email TEXT NOT NULL,
			expires_at INTEGER NOT NULL,
			used_at INTEGER,
			created_at INTEGER NOT NULL
		)
	`)
	return err
}

func createPasswordResetToken(db *sql.DB, email string, now time.Time) (string, error) {
	random := make([]byte, 32)
	if _, err := rand.Read(random); err != nil {
		return "", err
	}

	tokenHash := sha256.Sum256(random)
	token := hex.EncodeToString(tokenHash[:])
	tx, err := db.Begin()
	if err != nil {
		return "", err
	}
	defer tx.Rollback()

	if _, err := tx.Exec("DELETE FROM password_reset_tokens WHERE email = ?", email); err != nil {
		return "", err
	}
	if _, err := tx.Exec(
		"INSERT INTO password_reset_tokens (token_hash, email, expires_at, created_at) VALUES (?, ?, ?, ?)",
		token,
		email,
		now.Add(passwordResetLifetime).Unix(),
		now.Unix(),
	); err != nil {
		return "", err
	}
	if err := tx.Commit(); err != nil {
		return "", err
	}

	return token, nil
}

func validPasswordResetToken(db *sql.DB, token string, now time.Time) (bool, error) {
	var expiresAt int64
	var usedAt sql.NullInt64
	err := db.QueryRow(
		"SELECT expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?",
		token,
	).Scan(&expiresAt, &usedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	return usedAt.Valid == false && expiresAt > now.Unix(), nil
}

func resetPassword(db *sql.DB, token, password string, now time.Time) (bool, error) {
	var email string
	var expiresAt int64
	var usedAt sql.NullInt64
	tokenHash := token
	err := db.QueryRow(
		"SELECT email, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?",
		tokenHash,
	).Scan(&email, &expiresAt, &usedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	if usedAt.Valid || expiresAt <= now.Unix() {
		return false, nil
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return false, err
	}

	tx, err := db.Begin()
	if err != nil {
		return false, err
	}
	defer tx.Rollback()

	result, err := tx.Exec(
		"UPDATE users SET password_hash = ? WHERE email = ?",
		string(passwordHash),
		email,
	)
	if err != nil {
		return false, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	if rows != 1 {
		return false, nil
	}

	result, err = tx.Exec(
		"UPDATE password_reset_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL",
		now.Unix(),
		tokenHash,
	)
	if err != nil {
		return false, err
	}
	rows, err = result.RowsAffected()
	if err != nil {
		return false, err
	}
	if rows != 1 {
		return false, nil
	}
	if err := tx.Commit(); err != nil {
		return false, err
	}

	return true, nil
}

func sendPasswordResetEmail(to, token string) error {
	resetURL := strings.TrimRight(strings.TrimSpace(os.Getenv("APP_URL")), "/")
	if resetURL == "" {
		resetURL = "http://localhost:8080"
	}
	resetURL += "/reset-password?token=" + url.QueryEscape(token)

	return sendResendEmail(
		to,
		"Reset your Northstar password",
		"Hi,\r\n\r\n"+
			"Use this link to reset your Northstar password:\r\n"+
			resetURL+"\r\n\r\n"+
			"This link expires in 30 minutes and can be used once.\r\n",
	)
}

func sendResendEmail(to, subject, body string) error {
	apiKey := strings.TrimSpace(os.Getenv("RESEND_API_KEY"))
	from := strings.TrimSpace(os.Getenv("RESEND_FROM"))

	if apiKey == "" {
		return errors.New("RESEND_API_KEY is not configured")
	}
	if from == "" {
		return errors.New("RESEND_FROM is not configured")
	}
	fromAddress, err := mail.ParseAddress(from)
	if err != nil {
		return fmt.Errorf("invalid RESEND_FROM: %w", err)
	}

	client := resend.NewClient(apiKey)
	if _, err := client.Emails.Send(&resend.SendEmailRequest{
		From:    fromAddress.String(),
		To:      []string{to},
		Subject: subject,
		Text:    body,
	}); err != nil {
		return fmt.Errorf("send email: %w", err)
	}

	return nil
}

func passwordResetValidation(password, confirmPassword string) (passwordError, confirmError string) {
	if password == "" {
		passwordError = "Password is required."
	} else if len(password) < 6 {
		passwordError = "Password must be at least 6 characters."
	}

	if confirmPassword == "" {
		confirmError = "Confirm your password."
	} else if password != confirmPassword {
		confirmError = "Passwords do not match."
	}

	return passwordError, confirmError
}
