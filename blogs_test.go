package main

import (
	"database/sql"
	"os"
	"strings"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func newBlogTestDB(t *testing.T) *sql.DB {
	t.Helper()

	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	t.Cleanup(func() { db.Close() })

	schema, err := os.ReadFile("cmd/migrate/migrations/000003_create_blogs_table.up.sql")
	if err != nil {
		t.Fatal(err)
	}
	columns, err := os.ReadFile("cmd/migrate/migrations/000005_add_subtitle_image_content_to_blogs_table.up.sql")
	if err != nil {
		t.Fatal(err)
	}
	for _, statement := range []string{
		"CREATE TABLE categories (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, display_order INTEGER, created_at DATETIME)",
		"INSERT INTO categories (title) VALUES ('Design'), ('Culture')",
		string(schema),
		string(columns),
		`INSERT INTO blogs (title, category_id, created_at) VALUES
			('Alpha', 1, '2026-01-01 00:00:00'),
			('Bravo', 2, '2026-01-02 00:00:00'),
			('Charlie', NULL, '2026-01-03 00:00:00')`,
	} {
		if _, err := db.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}
	return db
}

func assertRecent(t *testing.T, value string) {
	t.Helper()

	createdAt, err := time.Parse("2006-01-02 15:04:05", value)
	if err != nil {
		t.Fatal(err)
	}
	if age := time.Since(createdAt); age < -time.Second || age > time.Minute {
		t.Fatalf("expected a creation time of now, got %q", value)
	}
}

func TestBlogList(t *testing.T) {
	db := newBlogTestDB(t)

	blogs, options, currentPage, lastPage, total, err := blogList(db, "", "", "created_at", "desc", 1, 2)
	if err != nil {
		t.Fatal(err)
	}
	if currentPage != 1 || lastPage != 2 || total != 3 {
		t.Fatalf("expected page 1 of 2 with 3 results, got page %d of %d with %d", currentPage, lastPage, total)
	}
	if len(blogs) != 2 || blogs[0].Title != "Charlie" || blogs[0].Category != "" || blogs[1].Category != "Culture" {
		t.Fatalf("unexpected first page: %#v", blogs)
	}
	if len(options) != 2 || options[0] != "Culture" || options[1] != "Design" {
		t.Fatalf("unexpected filter options: %#v", options)
	}

	blogs, _, _, _, total, err = blogList(db, "rav", "", "title", "asc", 1, 5)
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || blogs[0].Title != "Bravo" {
		t.Fatalf("expected Bravo search result, got %#v", blogs)
	}

	blogs, _, _, _, total, err = blogList(db, "", "Design", "category", "asc", 1, 5)
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || blogs[0].Title != "Alpha" {
		t.Fatalf("expected Design filter result, got %#v", blogs)
	}
}

func TestUpdateBlog(t *testing.T) {
	db := newBlogTestDB(t)

	values, err := blogFormValues(db, 3)
	if err != nil {
		t.Fatal(err)
	}
	if values["title"] != "Charlie" || values["category_id"] != "" {
		t.Fatalf("unexpected form values: %#v", values)
	}
	if _, err := blogFormValues(db, 99); err != sql.ErrNoRows {
		t.Fatalf("expected a missing blog to return ErrNoRows, got %v", err)
	}

	want := map[string]string{
		"title":       "Echo",
		"subtitle":    "More",
		"category_id": "2",
		"image":       "https://example.com/echo.jpg",
		"content":     "Full text",
	}
	categoryID, errors, err := validateBlog(db, want)
	if err != nil {
		t.Fatal(err)
	}
	if len(errors) != 0 {
		t.Fatalf("expected valid blog, got errors %#v", errors)
	}
	updated, err := updateBlog(db, 3, want, categoryID)
	if err != nil {
		t.Fatal(err)
	}
	if !updated {
		t.Fatal("expected blog to be updated")
	}

	got, err := blogFormValues(db, 3)
	if err != nil {
		t.Fatal(err)
	}
	for field, value := range want {
		if got[field] != value {
			t.Errorf("expected %s %q, got %q", field, value, got[field])
		}
	}

	var createdAt string
	if err := db.QueryRow("SELECT CAST(created_at AS TEXT) FROM blogs WHERE id = 3").Scan(&createdAt); err != nil {
		t.Fatal(err)
	}
	if createdAt != "2026-01-03 00:00:00" {
		t.Fatalf("expected editing to keep the creation time, got %q", createdAt)
	}

	other, err := blogFormValues(db, 1)
	if err != nil {
		t.Fatal(err)
	}
	if other["title"] != "Alpha" {
		t.Fatalf("expected other blogs to be unchanged, got %#v", other)
	}

	updated, err = updateBlog(db, 99, want, categoryID)
	if err != nil {
		t.Fatal(err)
	}
	if updated {
		t.Fatal("expected updating a missing blog to report false")
	}
}

func TestDeleteBlog(t *testing.T) {
	db := newBlogTestDB(t)

	deleted, err := deleteBlog(db, 1)
	if err != nil {
		t.Fatal(err)
	}
	if !deleted {
		t.Fatal("expected blog to be deleted")
	}

	deleted, err = deleteBlog(db, 1)
	if err != nil {
		t.Fatal(err)
	}
	if deleted {
		t.Fatal("expected deleting a missing blog to report false")
	}
}

func TestValidateBlog(t *testing.T) {
	db := newBlogTestDB(t)

	_, errors, err := validateBlog(db, map[string]string{})
	if err != nil {
		t.Fatal(err)
	}
	for _, field := range []string{"title", "subtitle", "category_id", "image", "content"} {
		if errors[field] == "" {
			t.Errorf("expected a validation error for %s", field)
		}
	}

	for _, id := range []string{"99", "abc"} {
		_, errors, err = validateBlog(db, map[string]string{"category_id": id})
		if err != nil {
			t.Fatal(err)
		}
		if errors["category_id"] != "Choose a valid category." {
			t.Errorf("expected category %q to be rejected, got %#v", id, errors)
		}
	}
}

func TestLatestBlogs(t *testing.T) {
	db := newBlogTestDB(t)

	if _, err := db.Exec(`INSERT INTO blogs (title, category_id, created_at) VALUES
		('Old', 1, '2025-01-01 00:00:00'),
		('Tie', 2, '2026-01-03 00:00:00')`); err != nil {
		t.Fatal(err)
	}
	for _, test := range []struct {
		limit int
		want  string
	}{
		{2, "Tie:Culture Charlie:"},
		{-1, "Tie:Culture Charlie: Bravo:Culture Alpha:Design Old:Design"},
	} {
		blogs, err := latestBlogs(db, test.limit)
		if err != nil {
			t.Fatal(err)
		}
		got := []string{}
		for _, item := range blogs {
			got = append(got, item.Title+":"+item.Category)
		}
		if strings.Join(got, " ") != test.want {
			t.Errorf("limit %d: expected %q, got %q", test.limit, test.want, got)
		}
	}

	if _, err := db.Exec("DELETE FROM blogs"); err != nil {
		t.Fatal(err)
	}
	if blogs, err := latestBlogs(db, 4); err != nil || blogs == nil || len(blogs) != 0 {
		t.Fatalf("expected an empty list, got %#v, %v", blogs, err)
	}
}

func TestFindBlogStory(t *testing.T) {
	db := newBlogTestDB(t)

	if _, err := db.Exec("UPDATE blogs SET subtitle = 'Sub', image = 'https://example.com/a.jpg', content = '<p>Hi <em>there</em></p><script>alert(1)</script>' WHERE id = 2"); err != nil {
		t.Fatal(err)
	}
	story, err := findBlogStory(db, 2)
	if err != nil {
		t.Fatal(err)
	}
	if story == nil {
		t.Fatal("expected a blog")
	}
	want := blogStory{featuredBlog{2, "Bravo", "Sub", "Culture", "https://example.com/a.jpg", "2026-01-02 00:00:00"}, "<p>Hi <em>there</em></p>"}
	if *story != want {
		t.Fatalf("expected %#v, got %#v", want, *story)
	}

	if story, err := findBlogStory(db, 99); err != nil || story != nil {
		t.Fatalf("expected no blog, got %#v, %v", story, err)
	}
}

func TestValidateBlogLengths(t *testing.T) {
	db := newBlogTestDB(t)

	for _, test := range []struct {
		field, atLimit, message string
	}{
		{"title", strings.Repeat("é", 200), "Title must be 200 characters or fewer."},
		{"subtitle", strings.Repeat("é", 300), "Subtitle must be 300 characters or fewer."},
		{"image", "https://example.com/" + strings.Repeat("a", 2028), "Image must be 2048 characters or fewer."},
		{"content", strings.Repeat("é", 100000), "Content must be 100000 characters or fewer."},
	} {
		_, errors, err := validateBlog(db, map[string]string{test.field: test.atLimit})
		if err != nil {
			t.Fatal(err)
		}
		if errors[test.field] != "" {
			t.Errorf("expected %s at the limit to be accepted, got %q", test.field, errors[test.field])
		}

		_, errors, err = validateBlog(db, map[string]string{test.field: test.atLimit + "a"})
		if err != nil {
			t.Fatal(err)
		}
		if errors[test.field] != test.message {
			t.Errorf("expected %q, got %q", test.message, errors[test.field])
		}
	}
}

func TestValidateBlogContent(t *testing.T) {
	db := newBlogTestDB(t)

	formatted := `<h2>Title</h2><p>Plain <strong>bold</strong> <em>italic</em> <s>strike</s> &lt;b&gt; &amp; ok<br>line</p><ul><li><p>One</p></li></ul><ol start="3"><li><p>Two</p></li></ol><blockquote><p>Quote</p></blockquote><pre><code>x</code></pre><p><a target="_blank" rel="noopener noreferrer nofollow" href="https://example.com">site</a></p><p></p>`
	for _, test := range []struct {
		name, content, want string
	}{
		{"editor formatting", formatted, formatted},
		{"empty paragraph", "<p></p>", ""},
		{"only spaces", "<p>&nbsp; <br></p><h2></h2>", ""},
		{"only a script", "<script>alert(1)</script>", ""},
		{"script and handlers", `<p onclick="x()">Hi</p><script>alert(1)</script><img src=x onerror=alert(1)>`, "<p>Hi</p>"},
		{"script link", `<p><a href="javascript:alert(1)">link</a></p>`, "<p>link</p>"},
	} {
		values := map[string]string{"content": test.content}
		_, errors, err := validateBlog(db, values)
		if err != nil {
			t.Fatal(err)
		}
		if values["content"] != test.want {
			t.Errorf("%s: expected %q, got %q", test.name, test.want, values["content"])
		}
		if rejected := errors["content"] == "Content is required."; rejected != (test.want == "") {
			t.Errorf("%s: unexpected content error %q", test.name, errors["content"])
		}
	}
}

func TestValidateBlogImage(t *testing.T) {
	db := newBlogTestDB(t)

	for _, image := range []string{"photo", "javascript:alert(1)", "https://"} {
		_, errors, err := validateBlog(db, map[string]string{"image": image})
		if err != nil {
			t.Fatal(err)
		}
		if errors["image"] != "Enter a valid image URL." {
			t.Errorf("expected image %q to be rejected, got %#v", image, errors)
		}
	}
}

func TestCreateBlog(t *testing.T) {
	db := newBlogTestDB(t)
	values := map[string]string{
		"title":       "Delta",
		"subtitle":    "More",
		"category_id": "2",
		"image":       "https://example.com/delta.jpg",
		"content":     "Full text",
	}

	categoryID, errors, err := validateBlog(db, values)
	if err != nil {
		t.Fatal(err)
	}
	if len(errors) != 0 {
		t.Fatalf("expected valid blog, got errors %#v", errors)
	}
	if err := createBlog(db, values, categoryID); err != nil {
		t.Fatal(err)
	}

	blogs, _, _, _, _, err := blogList(db, "Delta", "", "", "", 1, 5)
	if err != nil {
		t.Fatal(err)
	}
	if len(blogs) != 1 || blogs[0].Category != "Culture" {
		t.Fatalf("unexpected created blog: %#v", blogs)
	}

	assertRecent(t, blogs[0].CreatedAt)

	var subtitle, image, content string
	if err := db.QueryRow("SELECT subtitle, image, content FROM blogs WHERE title = 'Delta'").Scan(&subtitle, &image, &content); err != nil {
		t.Fatal(err)
	}
	if subtitle != "More" || image != "https://example.com/delta.jpg" || content != "Full text" {
		t.Fatalf("unexpected blog details: %q, %q, %q", subtitle, image, content)
	}
}
