/**
 * @file Parser for EdgeJS Template Engine
 * @author Carl Beattie <contact.carlbeattie@gmail.com>
 * @license MIT
 */

const html = require("./tree-sitter-html/grammar.js");

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar(html, {
	name: "edge",

	rules: {
		_node: ($) =>
			choice(
				$.doctype,
				$.entity,
				$.text,
				$.element,
				$.script_element,
				$.style_element,
				$.erroneous_end_tag,

				// Edge
				$.keyword,
				$.edge_statment,
        $._inline_directive,
				$.comment,
			),

		comment: (_) => token(/\{\{--\s*[\w\s]+\s*--\}\}/),

		keyword: ($) => alias(choice("@debugger"), $.directive),

		edge_statment: ($) =>
			choice($._mustache, $._mustache_escaped_html, $._mustache_escaped),

		_mustache: ($) => seq("{{", optional(alias($.text, $.javascript)), "}}"),

		_mustache_escaped_html: ($) =>
			seq("{{{", optional(alias($.text, $.javascript)), "}}}"),

		_mustache_escaped: ($) =>
			seq("@{{", optional(alias($.text, $.javascript)), "}}"),

		_inline_directive: ($) =>
			seq(
				alias(
					choice(
						"@!component",
						"@include",
						"@vite",
						"@stack",
						"@eval",
						"@includeIf",
            "@inject",
            "@let",
            "@assign",
            "@newError",
					),
					$.directive,
				),
				$.directive_parameter,
			),

    directive_parameter: ($) =>
      seq("(", optional(alias($.text, $.javascript)), ")"),

		text: ($) => prec.right(repeat1($._text)),

		_text: (_) =>
			// custom directive conflict resolution
			choice(
				token(prec(-1, /@[a-zA-Z\d]*[^\(-]/)),
				// orphan tags
				token(prec(-2, /[{}!@()?,-]/)),
				token(
					prec(
						-1,
						/[^\s(){!}@-]([^<>(){!}@,?]*[^<>{!}()@?,-])?/, // general text
					),
				),
			),
	},
});
