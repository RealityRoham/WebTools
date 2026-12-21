import prettier from "prettier/standalone";
import babel from "prettier/parser-babel";
import html from "prettier/parser-html";
import css from "prettier/parser-postcss";
import ts from "prettier/parser-typescript";
export const format = (v, k) =>
  prettier.format(v, {
    parser: { js: "babel", jsx: "typescript", html: "html", css: "css" }[k],
    plugins: [babel, html, css, ts],
    singleQuote: true,
  });
