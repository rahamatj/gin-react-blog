package main

import (
	"database/sql"
	"fmt"
	"html"
	"net/url"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/microcosm-cc/bluemonday"
)

const maxBlogRequestBytes = 5 << 20

var blogFieldRules = []struct {
	field     string
	label     string
	maxLength int
}{
	{"title", "Title", 200},
	{"subtitle", "Subtitle", 300},
	{"category_id", "Category", 0},
	{"image", "Image", 2048},
	{"content", "Content", 100000},
}

// blogContentPolicy allows only the formatting the blog editor can produce.
var blogContentPolicy = newBlogContentPolicy()

func newBlogContentPolicy() *bluemonday.Policy {
	policy := bluemonday.NewPolicy()
	policy.AllowElements("p", "br", "hr", "strong", "em", "s", "u", "h2", "h3", "ul", "ol", "li", "blockquote", "pre", "code")
	policy.AllowAttrs("start").Matching(bluemonday.Integer).OnElements("ol")
	policy.AllowAttrs("href", "target", "rel").OnElements("a")
	policy.AllowURLSchemes("http", "https", "mailto", "tel")
	policy.AllowRelativeURLs(true)
	policy.RequireParseableURLs(true)
	policy.RequireNoReferrerOnLinks(true)
	return policy
}

func hasVisibleText(content string) bool {
	text := html.UnescapeString(bluemonday.StrictPolicy().Sanitize(content))
	return strings.TrimSpace(text) != ""
}

type blog struct {
	ID        int    `json:"id"`
	Title     string `json:"title"`
	Category  string `json:"category"`
	CreatedAt string `json:"created_at"`
}

func blogList(db *sql.DB, search, filter, sort, direction string, page, perPage int) ([]blog, []string, int, int, int, error) {
	sortColumns := map[string]string{
		"id":         "blogs.id",
		"title":      "blogs.title",
		"category":   "categories.title",
		"created_at": "blogs.created_at",
	}
	sortColumn, ok := sortColumns[sort]
	if !ok {
		sortColumn = "blogs.created_at"
	}
	if direction != "desc" {
		direction = "asc"
	}

	where := []string{}
	args := []any{}
	if search != "" {
		where = append(where, "blogs.title LIKE ?")
		args = append(args, "%"+search+"%")
	}
	if filter != "" {
		where = append(where, "categories.title = ?")
		args = append(args, filter)
	}

	fromSQL := " FROM blogs LEFT JOIN categories ON categories.id = blogs.category_id"
	if len(where) > 0 {
		fromSQL += " WHERE " + strings.Join(where, " AND ")
	}

	var total int
	if err := db.QueryRow("SELECT COUNT(*)"+fromSQL, args...).Scan(&total); err != nil {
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
		"SELECT blogs.id, blogs.title, COALESCE(categories.title, ''), CAST(blogs.created_at AS TEXT)"+
			fromSQL+" ORDER BY "+sortColumn+" "+strings.ToUpper(direction)+", blogs.id LIMIT ? OFFSET ?",
		append(args, perPage, (page-1)*perPage)...,
	)
	if err != nil {
		return nil, nil, 0, 0, 0, err
	}
	defer rows.Close()

	blogs := []blog{}
	for rows.Next() {
		var item blog
		if err := rows.Scan(&item.ID, &item.Title, &item.Category, &item.CreatedAt); err != nil {
			return nil, nil, 0, 0, 0, err
		}
		blogs = append(blogs, item)
	}
	if err := rows.Err(); err != nil {
		return nil, nil, 0, 0, 0, err
	}

	filterRows, err := db.Query("SELECT DISTINCT categories.title FROM blogs JOIN categories ON categories.id = blogs.category_id ORDER BY categories.title")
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

	return blogs, filterOptions, page, lastPage, total, nil
}

type featuredBlog struct {
	ID        int    `json:"id"`
	Title     string `json:"title"`
	Subtitle  string `json:"subtitle"`
	Category  string `json:"category"`
	Image     string `json:"image"`
	CreatedAt string `json:"created_at"`
}

// latestBlogs returns the most recently created blogs, newest first. A negative
// limit returns all of them.
func latestBlogs(db *sql.DB, limit int) ([]featuredBlog, error) {
	rows, err := db.Query(
		"SELECT blogs.id, blogs.title, blogs.subtitle, COALESCE(categories.title, ''), blogs.image, CAST(blogs.created_at AS TEXT)"+
			" FROM blogs LEFT JOIN categories ON categories.id = blogs.category_id"+
			" ORDER BY blogs.created_at DESC, blogs.id DESC LIMIT ?",
		limit,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	blogs := []featuredBlog{}
	for rows.Next() {
		var item featuredBlog
		if err := rows.Scan(&item.ID, &item.Title, &item.Subtitle, &item.Category, &item.Image, &item.CreatedAt); err != nil {
			return nil, err
		}
		blogs = append(blogs, item)
	}
	return blogs, rows.Err()
}

type blogStory struct {
	featuredBlog
	Content string `json:"content"`
}

// findBlogStory returns a blog for public reading, or nil if it does not exist.
func findBlogStory(db *sql.DB, id int) (*blogStory, error) {
	var item blogStory
	err := db.QueryRow(
		"SELECT blogs.id, blogs.title, blogs.subtitle, COALESCE(categories.title, ''), blogs.image, blogs.content, CAST(blogs.created_at AS TEXT)"+
			" FROM blogs LEFT JOIN categories ON categories.id = blogs.category_id WHERE blogs.id = ?",
		id,
	).Scan(&item.ID, &item.Title, &item.Subtitle, &item.Category, &item.Image, &item.Content, &item.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	// Rows can predate or bypass the form's cleaning, so clean again here.
	item.Content = blogContentPolicy.Sanitize(item.Content)
	return &item, nil
}

func blogCategoryOptions(db *sql.DB) ([]category, error) {
	rows, err := db.Query("SELECT id, title FROM categories ORDER BY display_order, title")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	options := []category{}
	for rows.Next() {
		var item category
		if err := rows.Scan(&item.ID, &item.Title); err != nil {
			return nil, err
		}
		options = append(options, item)
	}
	return options, rows.Err()
}

// validateBlog checks the submitted values and replaces the content with a
// version that is safe to store and display.
func validateBlog(db *sql.DB, values map[string]string) (int, map[string]string, error) {
	errors := map[string]string{}
	for _, rule := range blogFieldRules {
		value := values[rule.field]
		if value == "" {
			errors[rule.field] = rule.label + " is required."
		} else if rule.maxLength > 0 && utf8.RuneCountInString(value) > rule.maxLength {
			errors[rule.field] = fmt.Sprintf("%s must be %d characters or fewer.", rule.label, rule.maxLength)
		}
	}

	if errors["content"] == "" {
		values["content"] = blogContentPolicy.Sanitize(values["content"])
		if !hasVisibleText(values["content"]) {
			values["content"] = ""
			errors["content"] = "Content is required."
		}
	}

	if errors["image"] == "" {
		image, err := url.Parse(values["image"])
		if err != nil || (image.Scheme != "http" && image.Scheme != "https") || image.Host == "" {
			errors["image"] = "Enter a valid image URL."
		}
	}

	categoryID := 0
	if values["category_id"] != "" {
		var exists bool
		id, err := strconv.Atoi(values["category_id"])
		if err == nil {
			if err := db.QueryRow("SELECT EXISTS (SELECT 1 FROM categories WHERE id = ?)", id).Scan(&exists); err != nil {
				return 0, nil, err
			}
		}
		if !exists {
			errors["category_id"] = "Choose a valid category."
		}
		categoryID = id
	}

	return categoryID, errors, nil
}

func createBlog(db *sql.DB, values map[string]string, categoryID int) error {
	_, err := db.Exec(
		"INSERT INTO blogs (title, subtitle, category_id, image, content, created_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)",
		values["title"],
		values["subtitle"],
		categoryID,
		values["image"],
		values["content"],
	)
	return err
}

func blogFormValues(db *sql.DB, id int) (map[string]string, error) {
	var title, subtitle, categoryID, image, content string
	err := db.QueryRow(
		"SELECT blogs.title, blogs.subtitle, COALESCE(CAST(categories.id AS TEXT), ''), blogs.image, blogs.content"+
			" FROM blogs LEFT JOIN categories ON categories.id = blogs.category_id WHERE blogs.id = ?",
		id,
	).Scan(&title, &subtitle, &categoryID, &image, &content)
	if err != nil {
		return nil, err
	}
	return map[string]string{
		"title":       title,
		"subtitle":    subtitle,
		"category_id": categoryID,
		"image":       image,
		"content":     content,
	}, nil
}

func updateBlog(db *sql.DB, id int, values map[string]string, categoryID int) (bool, error) {
	result, err := db.Exec(
		"UPDATE blogs SET title = ?, subtitle = ?, category_id = ?, image = ?, content = ? WHERE id = ?",
		values["title"],
		values["subtitle"],
		categoryID,
		values["image"],
		values["content"],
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

func deleteBlog(db *sql.DB, id int) (bool, error) {
	result, err := db.Exec("DELETE FROM blogs WHERE id = ?", id)
	if err != nil {
		return false, err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	return rowsAffected > 0, nil
}
