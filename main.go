package main

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/json"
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

type category struct {
	ID           int    `json:"id"`
	Title        string `json:"title"`
	DisplayOrder int    `json:"display_order"`
	CreatedAt    string `json:"created_at"`
}

func categoryList(db *sql.DB, search, filter, sort, direction string, page, perPage int) ([]category, []string, int, int, int, error) {
	allowedSorts := map[string]bool{
		"id":            true,
		"title":         true,
		"display_order": true,
		"created_at":    true,
	}
	if !allowedSorts[sort] {
		sort = "display_order"
	}
	if direction != "desc" {
		direction = "asc"
	}

	where := []string{}
	args := []any{}
	if search != "" {
		where = append(where, "title LIKE ?")
		args = append(args, "%"+search+"%")
	}
	if filter != "" {
		where = append(where, "title = ?")
		args = append(args, filter)
	}

	whereSQL := ""
	if len(where) > 0 {
		whereSQL = " WHERE " + strings.Join(where, " AND ")
	}

	var total int
	if err := db.QueryRow("SELECT COUNT(*) FROM categories"+whereSQL, args...).Scan(&total); err != nil {
		return nil, nil, 0, 0, 0, err
	}

	lastPage := (total + perPage - 1) / perPage
	if lastPage < 1 {
		lastPage = 1
	}
	if page > lastPage {
		page = lastPage
	}

	rows, err := db.Query(
		"SELECT id, title, display_order, CAST(created_at AS TEXT) FROM categories"+
			whereSQL+" ORDER BY "+sort+" "+strings.ToUpper(direction)+" LIMIT ? OFFSET ?",
		append(args, perPage, (page-1)*perPage)...,
	)
	if err != nil {
		return nil, nil, 0, 0, 0, err
	}
	defer rows.Close()

	categories := []category{}
	for rows.Next() {
		var item category
		if err := rows.Scan(&item.ID, &item.Title, &item.DisplayOrder, &item.CreatedAt); err != nil {
			return nil, nil, 0, 0, 0, err
		}
		categories = append(categories, item)
	}
	if err := rows.Err(); err != nil {
		return nil, nil, 0, 0, 0, err
	}

	filterRows, err := db.Query("SELECT DISTINCT title FROM categories ORDER BY title")
	if err != nil {
		return nil, nil, 0, 0, 0, err
	}
	defer filterRows.Close()

	filterOptions := []string{}
	for filterRows.Next() {
		var title string
		if err := filterRows.Scan(&title); err != nil {
			return nil, nil, 0, 0, 0, err
		}
		filterOptions = append(filterOptions, title)
	}
	if err := filterRows.Err(); err != nil {
		return nil, nil, 0, 0, 0, err
	}

	return categories, filterOptions, page, lastPage, total, nil
}

func categoryByID(db *sql.DB, id int) (category, error) {
	var item category
	err := db.QueryRow(
		"SELECT id, title, display_order, CAST(created_at AS TEXT) FROM categories WHERE id = ?",
		id,
	).Scan(&item.ID, &item.Title, &item.DisplayOrder, &item.CreatedAt)
	return item, err
}

func updateCategory(db *sql.DB, id int, title string, displayOrder int) (bool, error) {
	result, err := db.Exec(
		"UPDATE categories SET title = ?, display_order = ? WHERE id = ?",
		title,
		displayOrder,
		id,
	)
	if err != nil {
		return false, err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	return rowsAffected > 0, nil
}

func deleteCategory(db *sql.DB, id int) (bool, error) {
	result, err := db.Exec("DELETE FROM categories WHERE id = ?", id)
	if err != nil {
		return false, err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	return rowsAffected > 0, nil
}

func validateCategory(title, displayOrder string) (int, map[string]string) {
	errors := map[string]string{}
	title = strings.TrimSpace(title)
	displayOrder = strings.TrimSpace(displayOrder)

	if title == "" {
		errors["title"] = "Title is required."
	}

	displayOrderValue, err := strconv.Atoi(displayOrder)
	if err != nil || displayOrderValue < 0 {
		errors["display_order"] = "Display order must be a non-negative integer."
	}

	return displayOrderValue, errors
}

func parseCategoryForm(r *http.Request) (map[string]string, error) {
	values := map[string]string{}
	if strings.Contains(r.Header.Get("Content-Type"), "application/json") {
		if err := json.NewDecoder(r.Body).Decode(&values); err != nil {
			return nil, err
		}
		return values, nil
	}

	if err := r.ParseForm(); err != nil {
		return nil, err
	}
	for _, field := range []string{"id", "title", "display_order", "subtitle", "category_id", "image", "content"} {
		values[field] = r.FormValue(field)
	}
	return values, nil
}

func parseCategoryID(r *http.Request) (int, error) {
	if strings.Contains(r.Header.Get("Content-Type"), "application/json") {
		var payload struct {
			ID int `json:"id"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			return 0, err
		}
		return payload.ID, nil
	}

	if err := r.ParseForm(); err != nil {
		return 0, err
	}
	return strconv.Atoi(r.FormValue("id"))
}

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

	renderNewCategory := func(w http.ResponseWriter, r *http.Request, values map[string]string, errors map[string]string) error {
		return i.Render(w, r, "NewCategory", inertia.Props{
			"errors": errors,
			"values": values,
		})
	}

	renderNewBlog := func(w http.ResponseWriter, r *http.Request, values map[string]string, errors map[string]string) error {
		categories, err := blogCategoryOptions(db)
		if err != nil {
			return err
		}
		return i.Render(w, r, "NewBlog", inertia.Props{
			"categories": categories,
			"errors":     errors,
			"values":     values,
		})
	}

	renderEditBlog := func(w http.ResponseWriter, r *http.Request, id int, values map[string]string, errors map[string]string) error {
		categories, err := blogCategoryOptions(db)
		if err != nil {
			return err
		}
		return i.Render(w, r, "EditBlog", inertia.Props{
			"id":         id,
			"categories": categories,
			"errors":     errors,
			"values":     values,
		})
	}

	renderBlogs := func(page string, limit int) http.Handler {
		return i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			blogs, err := latestBlogs(db, limit)
			if err != nil {
				log.Printf("latest blogs lookup failed: %v", err)
				http.Error(w, "Unable to load blogs.", http.StatusInternalServerError)
				return
			}
			if err := i.Render(w, r, page, inertia.Props{"blogs": blogs}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
		}))
	}

	// The home page features the newest blog and lists the next three.
	router.GET("/", gin.WrapH(renderBlogs("Blog/Home", 4)))
	router.GET("/stories", gin.WrapH(renderBlogs("Blog/Stories", -1)))
	notFound := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNotFound)
		if err := i.Render(w, r, "Blog/NotFound", inertia.Props{}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})
	router.GET("/blog/:id", func(c *gin.Context) {
		i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			id, err := strconv.Atoi(c.Param("id"))
			if err != nil || id < 1 {
				notFound(w, r)
				return
			}
			story, err := findBlogStory(db, id)
			if err != nil {
				log.Printf("blog lookup failed: %v", err)
				http.Error(w, "Unable to load the blog.", http.StatusInternalServerError)
				return
			}
			if story == nil {
				notFound(w, r)
				return
			}
			if err := i.Render(w, r, "Blog/Story", inertia.Props{"blog": story}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
		})).ServeHTTP(c.Writer, c.Request)
	})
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
	router.GET("/new-category", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := renderNewCategory(w, r, map[string]string{
			"title":         "",
			"display_order": "",
		}, map[string]string{}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.POST("/new-category", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		formValues, err := parseCategoryForm(r)
		if err != nil {
			http.Error(w, "Unable to read category details.", http.StatusBadRequest)
			return
		}

		values := map[string]string{
			"title":         strings.TrimSpace(formValues["title"]),
			"display_order": strings.TrimSpace(formValues["display_order"]),
		}
		displayOrder, errors := validateCategory(values["title"], values["display_order"])
		if len(errors) > 0 {
			w.WriteHeader(http.StatusUnprocessableEntity)
			if err := renderNewCategory(w, r, values, errors); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		if _, err := db.Exec(
			"INSERT INTO categories (title, display_order, created_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
			values["title"],
			displayOrder,
		); err != nil {
			log.Printf("category creation failed: %v", err)
			http.Error(w, "Unable to create category.", http.StatusInternalServerError)
			return
		}

		http.Redirect(w, r, "/categories", http.StatusSeeOther)
	})))))
	router.POST("/edit-category", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id, err := parseCategoryID(r)
		if err != nil || id < 1 {
			http.Error(w, "A valid category ID is required.", http.StatusBadRequest)
			return
		}

		category, err := categoryByID(db, id)
		if errors.Is(err, sql.ErrNoRows) {
			http.Error(w, "Category not found.", http.StatusNotFound)
			return
		}
		if err != nil {
			log.Printf("category lookup failed: %v", err)
			http.Error(w, "Unable to load category.", http.StatusInternalServerError)
			return
		}

		if err := i.Render(w, r, "EditCategory", inertia.Props{
			"category": category,
		}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.PUT("/edit-category", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		formValues, err := parseCategoryForm(r)
		if err != nil {
			http.Error(w, "Unable to read category details.", http.StatusBadRequest)
			return
		}

		id, err := strconv.Atoi(strings.TrimSpace(formValues["id"]))
		if err != nil || id < 1 {
			http.Error(w, "A valid category ID is required.", http.StatusBadRequest)
			return
		}

		values := map[string]string{
			"title":         strings.TrimSpace(formValues["title"]),
			"display_order": strings.TrimSpace(formValues["display_order"]),
		}
		displayOrder, errors := validateCategory(values["title"], values["display_order"])
		if len(errors) > 0 {
			w.WriteHeader(http.StatusUnprocessableEntity)
			if err := i.Render(w, r, "EditCategory", inertia.Props{
				"category": category{
					ID:           id,
					Title:        values["title"],
					DisplayOrder: displayOrder,
				},
				"errors": errors,
			}); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		updated, err := updateCategory(db, id, values["title"], displayOrder)
		if err != nil {
			log.Printf("category update failed: %v", err)
			http.Error(w, "Unable to update category.", http.StatusInternalServerError)
			return
		}
		if !updated {
			http.Error(w, "Category not found.", http.StatusNotFound)
			return
		}

		http.Redirect(w, r, "/categories", http.StatusSeeOther)
	})))))
	router.DELETE("/delete-category", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id, err := parseCategoryID(r)
		if err != nil || id < 1 {
			http.Error(w, "A valid category ID is required.", http.StatusBadRequest)
			return
		}

		deleted, err := deleteCategory(db, id)
		if err != nil {
			log.Printf("category deletion failed: %v", err)
			http.Error(w, "Unable to delete category.", http.StatusInternalServerError)
			return
		}
		if !deleted {
			http.Error(w, "Category not found.", http.StatusNotFound)
			return
		}

		http.Redirect(w, r, "/categories", http.StatusSeeOther)
	})))))
	router.GET("/categories", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		query := r.URL.Query()
		page, err := strconv.Atoi(query.Get("page"))
		if err != nil || page < 1 {
			page = 1
		}

		search := strings.TrimSpace(query.Get("search"))
		filter := strings.TrimSpace(query.Get("filter"))
		sort := query.Get("sort")
		direction := query.Get("direction")

		categories, filterOptions, currentPage, lastPage, total, err := categoryList(db, search, filter, sort, direction, page, 5)
		if err != nil {
			log.Printf("category list failed: %v", err)
			http.Error(w, "Unable to load categories.", http.StatusInternalServerError)
			return
		}

		if err := i.Render(w, r, "Categories", inertia.Props{
			"categories": categories,
			"pagination": map[string]int{
				"current_page": currentPage,
				"per_page":     5,
				"last_page":    lastPage,
				"total":        total,
			},
			"filters": map[string]string{
				"search":    search,
				"filter":    filter,
				"sort":      sort,
				"direction": direction,
			},
			"filterOptions": filterOptions,
		}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.GET("/new-blog", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := renderNewBlog(w, r, map[string]string{
			"title":       "",
			"subtitle":    "",
			"category_id": "",
			"image":       "",
			"content":     "",
		}, map[string]string{}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.POST("/new-blog", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, maxBlogRequestBytes)
		formValues, err := parseCategoryForm(r)
		if err != nil {
			http.Error(w, "Unable to read blog details.", http.StatusBadRequest)
			return
		}

		values := map[string]string{}
		for _, field := range []string{"title", "subtitle", "category_id", "image", "content"} {
			values[field] = strings.TrimSpace(formValues[field])
		}
		categoryID, errors, err := validateBlog(db, values)
		if err != nil {
			log.Printf("blog validation failed: %v", err)
			http.Error(w, "Unable to create blog.", http.StatusInternalServerError)
			return
		}
		if len(errors) > 0 {
			w.WriteHeader(http.StatusUnprocessableEntity)
			if err := renderNewBlog(w, r, values, errors); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		if err := createBlog(db, values, categoryID); err != nil {
			log.Printf("blog creation failed: %v", err)
			http.Error(w, "Unable to create blog.", http.StatusInternalServerError)
			return
		}

		http.Redirect(w, r, "/blogs", http.StatusSeeOther)
	})))))
	router.POST("/edit-blog", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id, err := parseCategoryID(r)
		if err != nil || id < 1 {
			http.Error(w, "A valid blog ID is required.", http.StatusBadRequest)
			return
		}

		values, err := blogFormValues(db, id)
		if errors.Is(err, sql.ErrNoRows) {
			http.Error(w, "Blog not found.", http.StatusNotFound)
			return
		}
		if err != nil {
			log.Printf("blog lookup failed: %v", err)
			http.Error(w, "Unable to load blog.", http.StatusInternalServerError)
			return
		}

		if err := renderEditBlog(w, r, id, values, map[string]string{}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))
	router.PUT("/edit-blog", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, maxBlogRequestBytes)
		formValues, err := parseCategoryForm(r)
		if err != nil {
			http.Error(w, "Unable to read blog details.", http.StatusBadRequest)
			return
		}

		id, err := strconv.Atoi(strings.TrimSpace(formValues["id"]))
		if err != nil || id < 1 {
			http.Error(w, "A valid blog ID is required.", http.StatusBadRequest)
			return
		}

		values := map[string]string{}
		for _, field := range []string{"title", "subtitle", "category_id", "image", "content"} {
			values[field] = strings.TrimSpace(formValues[field])
		}
		categoryID, errors, err := validateBlog(db, values)
		if err != nil {
			log.Printf("blog validation failed: %v", err)
			http.Error(w, "Unable to update blog.", http.StatusInternalServerError)
			return
		}
		if len(errors) > 0 {
			w.WriteHeader(http.StatusUnprocessableEntity)
			if err := renderEditBlog(w, r, id, values, errors); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
			return
		}

		updated, err := updateBlog(db, id, values, categoryID)
		if err != nil {
			log.Printf("blog update failed: %v", err)
			http.Error(w, "Unable to update blog.", http.StatusInternalServerError)
			return
		}
		if !updated {
			http.Error(w, "Blog not found.", http.StatusNotFound)
			return
		}

		http.Redirect(w, r, "/blogs", http.StatusSeeOther)
	})))))
	router.DELETE("/delete-blog", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id, err := parseCategoryID(r)
		if err != nil || id < 1 {
			http.Error(w, "A valid blog ID is required.", http.StatusBadRequest)
			return
		}

		deleted, err := deleteBlog(db, id)
		if err != nil {
			log.Printf("blog deletion failed: %v", err)
			http.Error(w, "Unable to delete blog.", http.StatusInternalServerError)
			return
		}
		if !deleted {
			http.Error(w, "Blog not found.", http.StatusNotFound)
			return
		}

		http.Redirect(w, r, "/blogs", http.StatusSeeOther)
	})))))
	router.GET("/blogs", gin.WrapH(requireAuth(authSecret, i.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		query := r.URL.Query()
		page, err := strconv.Atoi(query.Get("page"))
		if err != nil || page < 1 {
			page = 1
		}

		search := strings.TrimSpace(query.Get("search"))
		filter := strings.TrimSpace(query.Get("filter"))
		sort := query.Get("sort")
		direction := query.Get("direction")
		if sort == "" {
			sort, direction = "created_at", "desc"
		}

		blogs, filterOptions, currentPage, lastPage, total, err := blogList(db, search, filter, sort, direction, page, 5)
		if err != nil {
			log.Printf("blog list failed: %v", err)
			http.Error(w, "Unable to load blogs.", http.StatusInternalServerError)
			return
		}

		if err := i.Render(w, r, "Blogs", inertia.Props{
			"blogs": blogs,
			"pagination": map[string]int{
				"current_page": currentPage,
				"per_page":     5,
				"last_page":    lastPage,
				"total":        total,
			},
			"filters": map[string]string{
				"search":    search,
				"filter":    filter,
				"sort":      sort,
				"direction": direction,
			},
			"filterOptions": filterOptions,
		}); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
	})))))

	router.NoRoute(gin.WrapH(i.Middleware(notFound)))

	log.Println("Northstar is running at http://localhost:8080")
	if err := router.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
