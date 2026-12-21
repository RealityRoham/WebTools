const names = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  autofocus: "autoFocus",
  maxlength: "maxLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  autocomplete: "autoComplete",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  checked: "defaultChecked",
};
const camel = (s) =>
  s.startsWith("--") ? s : s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
export function convert({ html, js }, modules = false) {
  const template = document.createElement("template"),
    warnings = new Set();
  template.innerHTML = html;
  function node(el) {
    if (el.nodeType === 3)
      return el.data.trim() || !el.data.includes("\n")
        ? "{" + JSON.stringify(el.data) + "}"
        : "";
    if (el.nodeType !== 1) return "";
    if (["script", "style"].includes(el.localName)) {
      warnings.add("Move embedded scripts and styles to their own tabs.");
      return "";
    }
    let attrs = "";
    for (let { name, value } of el.attributes) {
      if (name.startsWith("on")) {
        let event = {
          onclick: "onClick",
          oninput: "onInput",
          onchange: "onChange",
          onfocus: "onFocus",
          onblur: "onBlur",
        }[name];
        if (event)
          attrs +=
            " " +
            event +
            "={(event)=>{(function(event){" +
            value +
            "}).call(event.currentTarget,event)}}";
        else warnings.add("Rewrite " + name + " as a React handler.");
        continue;
      }
      let prop =
        names[name] ||
        (/^(stroke-|fill-|clip-|font-)/.test(name) ? camel(name) : name);
      let expr = JSON.stringify(value);
      if (name === "style")
        expr = JSON.stringify(
          Object.fromEntries(
            Array.from(el.style).map((p) => [
              camel(p),
              el.style.getPropertyValue(p),
            ])
          )
        );
      if (
        [
          "disabled",
          "required",
          "checked",
          "readonly",
          "multiple",
          "autofocus",
          "hidden",
          "selected",
        ].includes(name)
      )
        expr = "true";
      if (name === "class" && modules)
        expr = value
          .split(/\s+/)
          .map((c) => "styles[" + JSON.stringify(c) + "]")
          .join(' + " " + ');
      attrs += " " + prop + "={" + expr + "}";
    }
    let tag = el.localName,
      body = Array.from(el.childNodes, node).join("");
    return "<" + tag + attrs + (body ? ">" + body + "</" + tag + ">" : " />");
  }
  const body = Array.from(template.content.childNodes, node).join("");
  if (js.trim())
    warnings.add(
      "Imperative JS runs in useEffect. Scope selectors to the ref and clean up listeners and timers before reuse. Inline handlers cannot see effect-local variables."
    );
  if (modules)
    warnings.add(
      "CSS Modules require local class selectors. Adapt globals, ID selectors and JS class lookups in your project."
    );
  let jsx = `function App({className = ""} = {}) {
 const root = React.useRef(null);
 ${js.trim() ? "React.useEffect(() => {\n" + js + "\n}, []);" : ""}
 return <div ref={root} className={"wt-root " + className}>${body}</div>
}`;
  return { jsx, warnings: [...warnings].join(" ") };
}
