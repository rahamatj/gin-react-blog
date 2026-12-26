package main

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"errors"
	"log"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	inertia "github.com/romsar/gonertia"
	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"
)

const authCookieName = "northstar_auth"

func createAuthCookie(secret []byte, now time.Time) string {
	timestamp := strconv.FormatInt(now.Unix(), 10)
	mac := hmac.New(sha256.New, secret)
	_, _ = mac.Write([]byte(timestamp))

	return timestamp + "." + base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func validAuthCookie(value string, secret []byte, now time.Time) bool {
	parts := strings.Split(value, ".")
	if len(parts) != 2 {
		return false
	}

	timestamp, err := strconv.ParseInt(parts[0], 10, 64)
	age := now.Unix() - timestamp
	if err != nil || age < 0 || age > int64((24*time.Hour)/time.Second) {
		return false
	}

	mac := hmac.New(sha256.New, secret)
	_, _ = mac.Write([]byte(parts[0]))
	expected := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))

	return hmac.Equal([]byte(parts[1]), []byte(expected))
}

func requireAuth(secret []byte, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(authCookieName)
		if err != nil || !validAuthCookie(cookie.Value, secret, time.Now()) {
			http.Redirect(w, r, "/login", http.StatusSeeOther)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func redirectAuthenticated(secret []byte, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(authCookieName)
		if err == nil && validAuthCookie(cookie.Value, secret, time.Now()) {
			http.Redirect(w, r, "/admin", http.StatusSeeOther)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func authenticateUser(db *sql.DB, email, password string) (bool, error) {
	var passwordHash string
	err := db.QueryRow(
		"SELECT password_hash FROM users WHERE email = ?",
		email,
	).Scan(&passwordHash)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	return bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(password)) == nil, nil
}

func emailExists(db *sql.DB, email string) (bool, error) {
	var exists int
	err := db.QueryRow(
		"SELECT 1 FROM users WHERE email = ?",
		email,
	).Scan(&exists)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	return true, nil
}

func validateEmail(email string) string {
	address, err := mail.ParseAddress(email)
	if email == "" {
		return "Email address is required."
	}
	if err != nil || address.Address != email {
		return "Enter a valid email address."
	}
	return ""
}

func loginValidation(email, password string) (emailError, passwordError string) {
	emailError = validateEmail(email)

	if password == "" {
		passwordError = "Password is required."
	} else if len(password) < 6 {
		passwordError = "Password must be at least 6 characters."
	}

	return emailError, passwordError
}

func main() {
	if err := godotenv.Load(); err != nil {
		log.Printf("environment file not loaded: %v", err)
	}

	i, err := inertia.NewFromFile("resources/views/root.html")
	if err != nil {
		log.Fatal(err)
	}

	authSecret := make([]byte, 32)
	if _, err := rand.Read(authSecret); err != nil {
		log.Fatal(err)
	}

	db, err := sql.Open("sqlite", "file:blog.db?mode=rw")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	if err := db.Ping(); err != nil {
		log.Fatal(err)
	}
	if err := initializePasswordReset(db); err != nil {
		log.Fatal(err)
	}

	router := gin.New()
	router.Use(gin.Logger(), gin.Recovery())
	router.Static("/build", "./public/build")

	renderPage := func(page string) http.Handler {
		return i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if err := i.Render(w, r, page, inertia.Props{}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
		}))
	}

	router.GET("/", gin.WrapH(renderPage("Blog/Home")))
	router.GET("/stories", gin.WrapH(renderPage("Blog/Stories")))
	router.GET("/article", gin.WrapH(renderPage("Blog/Article")))
	router.GET("/about", gin.WrapH(renderPage("Blog/About")))
	router.GET("/contact", gin.WrapH(renderPage("Blog/Contact")))
	router.GET("/login", gin.WrapH(redirectAuthenticated(authSecret, renderPage("Login"))))
	router.GET("/forgot-password", gin.WrapH(redirectAuthenticated(authSecret, renderPage("ForgotPassword"))))
	router.POST("/forgot-password", gin.WrapH(redirectAuthenticated(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseForm(); err != nil {
			http.Error(w, "Unable to read the email address.", http.StatusBadRequest)
			return
		}

		email := strings.TrimSpace(r.FormValue("email"))
		emailError := validateEmail(email)
		if emailError != "" {
			if err := i.Render(w, r, "ForgotPassword", inertia.Props{
				"error": emailError,
				"email": email,
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		exists, err := emailExists(db, email)
		if err != nil {
			http.Error(w, "Unable to check the email address.", http.StatusInternalServerError)
			return
		}
		if !exists {
			if err := i.Render(w, r, "ForgotPassword", inertia.Props{
				"error": "No account found with that email address.",
				"email": email,
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		token, err := createPasswordResetToken(db, email, time.Now())
		if err != nil {
			log.Printf("password reset link creation failed: %v", err)
			http.Error(w, "Unable to create a password reset link.", http.StatusInternalServerError)
			return
		}
		if err := sendPasswordResetEmail(email, token); err != nil {
			log.Printf("password reset email failed: %v", err)
			http.Error(w, "Unable to send the password reset email.", http.StatusInternalServerError)
			return
		}
		if err := i.Render(w, r, "ForgotPassword", inertia.Props{
			"sent":  true,
			"email": email,
		}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.GET("/reset-password", gin.WrapH(redirectAuthenticated(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token := r.URL.Query().Get("token")
		valid, err := validPasswordResetToken(db, token, time.Now())
		if err != nil {
			http.Error(w, "Unable to verify the password reset link.", http.StatusInternalServerError)
			return
		}
		if !valid {
			if err := i.Render(w, r, "ResetPassword", inertia.Props{
				"error": "This reset link is invalid or has expired.",
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		if err := i.Render(w, r, "ResetPassword", inertia.Props{
			"token": token,
		}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.POST("/reset-password", gin.WrapH(redirectAuthenticated(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseForm(); err != nil {
			http.Error(w, "Unable to read the password reset details.", http.StatusBadRequest)
			return
		}

		token := r.FormValue("token")
		password := r.FormValue("password")
		confirmPassword := r.FormValue("confirmPassword")
		passwordError, confirmError := passwordResetValidation(password, confirmPassword)
		if passwordError != "" || confirmError != "" {
			if err := i.Render(w, r, "ResetPassword", inertia.Props{
				"token":         token,
				"passwordError": passwordError,
				"confirmError":  confirmError,
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		reset, err := resetPassword(db, token, password, time.Now())
		if err != nil {
			http.Error(w, "Unable to reset the password.", http.StatusInternalServerError)
			return
		}
		if !reset {
			if err := i.Render(w, r, "ResetPassword", inertia.Props{
				"error": "This reset link is invalid or has expired.",
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		if err := i.Render(w, r, "ResetPassword", inertia.Props{
			"success": true,
		}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.POST("/login", gin.WrapH(redirectAuthenticated(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseForm(); err != nil {
			http.Error(w, "Unable to read login details.", http.StatusBadRequest)
			return
		}

		email := strings.TrimSpace(r.FormValue("email"))
		password := r.FormValue("password")
		emailError, passwordError := loginValidation(email, password)
		if emailError != "" || passwordError != "" {
			if err := i.Render(w, r, "Login", inertia.Props{
				"emailError":    emailError,
				"passwordError": passwordError,
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		authenticated, err := authenticateUser(db, email, password)
		if err != nil {
			http.Error(w, "Unable to authenticate at this time.", http.StatusInternalServerError)
			return
		}
		if !authenticated {
			if err := i.Render(w, r, "Login", inertia.Props{
				"error": "wrong credentials",
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		http.SetCookie(w, &http.Cookie{
			Name:     authCookieName,
			Value:    createAuthCookie(authSecret, time.Now()),
			Path:     "/",
			HttpOnly: true,
			Secure:   r.TLS != nil,
			SameSite: http.SameSiteLaxMode,
			MaxAge:   int((24 * time.Hour) / time.Second),
		})
		http.Redirect(w, r, "/admin", http.StatusSeeOther)
	})))))
	router.POST("/logout", gin.WrapH(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.SetCookie(w, &http.Cookie{
			Name:     authCookieName,
			Value:    "",
			Path:     "/",
			HttpOnly: true,
			Secure:   r.TLS != nil,
			SameSite: http.SameSiteLaxMode,
			MaxAge:   -1,
		})
		http.Redirect(w, r, "/login", http.StatusSeeOther)
	})))
	router.GET("/admin", gin.WrapH(requireAuth(authSecret, renderPage("Admin"))))

	router.NoRoute(gin.WrapH(i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNotFound)
		if err := i.Render(w, r, "Blog/NotFound", inertia.Props{}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	}))))

	log.Println("Northstar is running at http://localhost:8080")
	if err := router.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
