package main

import (
	"database/sql"
	"testing"
	"time"

	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"
)

func TestCreatePasswordResetToken(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()

	if err := initializePasswordReset(db); err != nil {
		t.Fatal(err)
	}

	now := time.Now()
	token, err := createPasswordResetToken(db, "admin@email.com", now)
	if err != nil {
		t.Fatal(err)
	}
	if token == "" {
		t.Fatal("expected a reset token")
	}

	valid, err := validPasswordResetToken(db, token, now)
	if err != nil {
		t.Fatal(err)
	}
	if !valid {
		t.Fatal("expected the created reset token to be valid")
	}
}

func TestResetPassword(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()

	if err := initializePasswordReset(db); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`
		CREATE TABLE users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			email TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL
		)
	`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(
		"INSERT INTO users (email, password_hash) VALUES (?, ?)",
		"admin@email.com",
		"old-password-hash",
	); err != nil {
		t.Fatal(err)
	}

	now := time.Now()
	token, err := createPasswordResetToken(db, "admin@email.com", now)
	if err != nil {
		t.Fatal(err)
	}
	reset, err := resetPassword(db, token, "654321", now)
	if err != nil {
		t.Fatal(err)
	}
	if !reset {
		t.Fatal("expected password reset to succeed")
	}

	var passwordHash string
	if err := db.QueryRow(
		"SELECT password_hash FROM users WHERE email = ?",
		"admin@email.com",
	).Scan(&passwordHash); err != nil {
		t.Fatal(err)
	}
	if err := bcrypt.CompareHashAndPassword(
		[]byte(passwordHash),
		[]byte("654321"),
	); err != nil {
		t.Fatal("expected the new password to be stored as a bcrypt hash")
	}

	resetAgain, err := resetPassword(db, token, "another-password", now)
	if err != nil {
		t.Fatal(err)
	}
	if resetAgain {
		t.Fatal("expected a reset token to be single-use")
	}
}
