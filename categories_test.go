package main

import (
	"database/sql"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func TestCategoryList(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}

	defer db.Close()

	if _, err := db.Exec(`
		CREATE TABLE categories (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT,
			display_order INTEGER,
			created_at DATETIME
		)
	`); err != nil {
		t.Fatal(err)
	}

	for index, title := range []string{"Design", "Culture", "Wellbeing", "Technology", "Travel", "Food", "Books", "Photography", "Interviews", "Creative Practice"} {
		if _, err := db.Exec(
			"INSERT INTO categories (title, display_order, created_at) VALUES (?, ?, ?)",
			title,
			index+1,
			"2026-01-01 00:00:00",
		); err != nil {
			t.Fatal(err)
		}
	}

	categories, _, currentPage, lastPage, total, err := categoryList(db, "", "", "display_order", "asc", 2, 5)
	if err != nil {
		t.Fatal(err)
	}
	if currentPage != 2 || lastPage != 2 || total != 10 {
		t.Fatalf("expected page 2 of 2 with 10 results, got page %d of %d with %d", currentPage, lastPage, total)
	}
	if len(categories) != 5 || categories[0].Title != "Food" {
		t.Fatalf("expected second page to start with Food, got %#v", categories)
	}

	filtered, _, _, _, total, err := categoryList(db, "Tech", "", "title", "asc", 1, 5)
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || len(filtered) != 1 || filtered[0].Title != "Technology" {
		t.Fatalf("expected Technology search result, got %#v", filtered)
	}

	filtered, _, _, _, total, err = categoryList(db, "", "Design", "title", "asc", 1, 5)
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || len(filtered) != 1 || filtered[0].Title != "Design" {
		t.Fatalf("expected Design filter result, got %#v", filtered)
	}
}

func TestValidateCategory(t *testing.T) {
	displayOrder, createdAt, errors := validateCategory("Design", "2", "2026-01-02T15:04")
	if len(errors) != 0 {
		t.Fatalf("expected valid category, got errors %#v", errors)
	}

	if displayOrder != 2 || createdAt.Format("2006-01-02 15:04") != "2026-01-02 15:04" {
		t.Fatalf("unexpected parsed category values: %d %v", displayOrder, createdAt)
	}

	_, _, errors = validateCategory("", "-1", "invalid")
	if errors["title"] == "" || errors["display_order"] == "" || errors["created_at"] == "" {
		t.Fatalf("expected validation errors for every field, got %#v", errors)
	}
}

func TestParseCategoryFormJSON(t *testing.T) {
	request := httptest.NewRequest(
		"POST",
		"/new-category",
		strings.NewReader(`{"title":"Design","display_order":"2","created_at":"2026-01-02T15:04"}`),
	)
	request.Header.Set("Content-Type", "application/json")

	values, err := parseCategoryForm(request)
	if err != nil {
		t.Fatal(err)
	}

	if values["title"] != "Design" || values["display_order"] != "2" || values["created_at"] != "2026-01-02T15:04" {
		t.Fatalf("unexpected category form values: %#v", values)
	}
}

func TestParseCategoryIDJSON(t *testing.T) {
	request := httptest.NewRequest(
		"POST",
		"/edit-category",
		strings.NewReader(`{"id":7}`),
	)
	request.Header.Set("Content-Type", "application/json")

	id, err := parseCategoryID(request)
	if err != nil {
		t.Fatal(err)
	}

	if id != 7 {
		t.Fatalf("expected category ID 7, got %d", id)
	}
}

func TestCategoryByID(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}

	defer db.Close()

	if _, err := db.Exec(`
		CREATE TABLE categories (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT,
			display_order INTEGER,
			created_at DATETIME
		)
	`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(
		"INSERT INTO categories (title, display_order, created_at) VALUES (?, ?, ?)",
		"Design",
		2,
		"2026-01-02 15:04:00",
	); err != nil {
		t.Fatal(err)
	}

	item, err := categoryByID(db, 1)
	if err != nil {
		t.Fatal(err)
	}
	if item.ID != 1 || item.Title != "Design" || item.DisplayOrder != 2 || item.CreatedAt != "2026-01-02 15:04:00" {
		t.Fatalf("unexpected category: %#v", item)
	}
}

func TestUpdateCategory(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()

	if _, err := db.Exec(`
		CREATE TABLE categories (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT,
			display_order INTEGER,
			created_at DATETIME
		)
	`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(
		"INSERT INTO categories (title, display_order, created_at) VALUES (?, ?, ?)",
		"Design",
		1,
		"2026-01-01 00:00:00",
	); err != nil {
		t.Fatal(err)
	}

	createdAt, _ := time.Parse("2006-01-02T15:04", "2026-02-03T12:30")
	updated, err := updateCategory(db, 1, "Culture", 4, createdAt)
	if err != nil {
		t.Fatal(err)
	}
	if !updated {
		t.Fatal("expected category to be updated")
	}

	item, err := categoryByID(db, 1)
	if err != nil {
		t.Fatal(err)
	}
	if item.Title != "Culture" || item.DisplayOrder != 4 || item.CreatedAt != "2026-02-03 12:30:00" {
		t.Fatalf("unexpected updated category: %#v", item)
	}
}

func TestParseCategoryFormJSONWithID(t *testing.T) {
	request := httptest.NewRequest(
		"PUT",
		"/edit-category",
		strings.NewReader(`{"id":"7","title":"Design","display_order":"2","created_at":"2026-01-02T15:04"}`),
	)
	request.Header.Set("Content-Type", "application/json")

	values, err := parseCategoryForm(request)
	if err != nil {
		t.Fatal(err)
	}

	if values["id"] != "7" || values["title"] != "Design" {
		t.Fatalf("unexpected category form values: %#v", values)
	}
}

func TestDeleteCategory(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()

	if _, err := db.Exec(`
		CREATE TABLE categories (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT,
			display_order INTEGER,
			created_at DATETIME
		)
	`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(
		"INSERT INTO categories (title, display_order, created_at) VALUES (?, ?, ?)",
		"Design",
		1,
		"2026-01-01 00:00:00",
	); err != nil {
		t.Fatal(err)
	}

	deleted, err := deleteCategory(db, 1)
	if err != nil {
		t.Fatal(err)
	}
	if !deleted {
		t.Fatal("expected category to be deleted")
	}

	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM categories WHERE id = 1").Scan(&count); err != nil {
		t.Fatal(err)
	}
	if count != 0 {
		t.Fatalf("expected category row to be deleted, found %d", count)
	}
}
