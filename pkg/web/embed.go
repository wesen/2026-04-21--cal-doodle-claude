// Package web embeds the built frontend SPA into the binary.
// Run `go generate ./pkg/web` to copy web/dist into public/ before building.
//
//go:generate go run generate.go
package web

import (
	"embed"
	"io/fs"
)

//go:embed public
var embeddedFS embed.FS

// PublicFS returns the embedded SPA filesystem rooted at "public".
// If the frontend hasn't been built, PublicFS returns an fs.FS whose
// index.html lookup will fail — callers should fall back to the dev proxy.
func PublicFS() fs.FS {
	sub, err := fs.Sub(embeddedFS, "public")
	if err != nil {
		panic(err)
	}
	return sub
}

// HasIndex reports whether the embedded tree actually contains index.html
// (i.e. the frontend has been built and `go generate ./pkg/web` ran).
func HasIndex() bool {
	_, err := fs.Stat(PublicFS(), "index.html")
	return err == nil
}
