; inherits: html

(comment) @comment

[
  (directive)
  (directive_start)
  (directive_end)
] @tag

(mustache
  "{{" @keyword
  "}}" @keyword)

(mustache_escaped
  "@{{" @tag.delimiter
  "}}" @tag.delimiter)

(mustache_escaped_html
  "{{{" @keyword
  "}}}" @keyword)

