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
				$.loop,
				$.condtional,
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

		loop: ($) => choice($._each),

		_loop_operator: ($) =>
			seq(alias("@else", $.directive), optional($._loop_directive_body)),

		_each: ($) =>
			seq(
				alias("@each", $.directive_start),
				$._loop_directive_body,
				alias("@end", $.directive_end),
			),

		condtional: ($) => choice($._if, $._unless),

		_condtional_operator: ($) =>
			seq(
				alias(/@(elseif|else)/, $.directive),
				optional($._condtional_directive_body),
			),

		_if: ($) =>
			seq(
				alias("@if", $.directive_start),
				$._condtional_directive_body,
				alias("@end", $.directive_end),
			),

		_unless: ($) =>
			seq(
				alias("@unless", $.directive_start),
				$._condtional_directive_body,
				alias("@end", $.directive_end),
			),

		_loop_body: ($) =>
			repeat1(
				choice(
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
					$.loop,
					$._loop_operator,
					$.condtional,
				),
			),

		_loop_directive_body: ($) =>
			prec.right(seq($.directive_parameter, optional($._loop_body))),

		_condtional_body: ($) =>
			repeat1(
				choice(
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
					$.loop,
					$.condtional,
					$._condtional_operator,
				),
			),

		_condtional_directive_body: ($) =>
			prec.right(seq($.directive_parameter, optional($._condtional_body))),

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
