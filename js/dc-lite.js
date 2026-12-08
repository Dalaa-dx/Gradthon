/*!
 * dc-lite.js — a tiny template + state runtime for the Graduate Journey screens.
 *
 * Each screen is a plain HTML page with:
 *   <template id="view"> … markup with {{ holes }}, <sc-if>, <sc-for> … </template>
 *   <script> class Component extends DCLogic { renderVals() { … } } DC.mount(Component, {...}) </script>
 *
 * Template syntax
 *   {{ path }}                       dotted lookup into the object returned by renderVals()
 *   attr="{{ path }}"                raw value (function, number, boolean, object)
 *   attr="a {{ x }} b"               interpolated string
 *   onClick="{{ fn }}"               event handler (any on<Event>; onChange = "input" for text fields)
 *   ref="{{ fn }}"                   callback ref, called with the element after each render
 *   <sc-if value="{{ cond }}">…      conditional block
 *   <sc-for list="{{ xs }}" as="x">  loop; {{ x.* }} and {{ $index }} in scope
 *
 * Component API (React-like): this.props, this.state, this.setState(obj|fn, cb),
 * this.forceUpdate(cb), componentDidMount(), componentDidUpdate(prevProps, prevState),
 * componentWillUnmount().
 * URL query parameters override props, e.g. Station03.html?gender=طالبة
 *
 * No dependencies. MIT licensed.
 */
(function (global) {
  'use strict';

  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;
  var BOOL_ATTRS = { checked: 1, disabled: 1, selected: 1, hidden: 1, muted: 1, autoplay: 1, playsinline: 1, loop: 1, controls: 1, readonly: 1, required: 1, multiple: 1, open: 1 };

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (path === 'undefined' || path === '') return undefined;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var q = path.match(/^(['"])(.*)\1$/);
    if (q) return q[2];
    var parts = path.split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function toText(v) {
    return v == null || v === false ? '' : String(v);
  }

  function interpolate(str, scope) {
    return str.replace(HOLE, function (_, p) { return toText(lookup(p, scope)); });
  }

  function styleToString(o) {
    return Object.keys(o).map(function (k) {
      var prop = k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); });
      return prop + ':' + o[k];
    }).join(';');
  }

  function eventType(attrName, el) {
    var t = attrName.slice(2).toLowerCase();
    if (t === 'change') {
      var tag = el.localName;
      var type = (el.getAttribute('type') || '').toLowerCase();
      if ((tag === 'input' && !/^(checkbox|radio|file|range|color|date|time)$/.test(type)) || tag === 'textarea') return 'input';
    }
    if (t === 'doubleclick') return 'dblclick';
    return t;
  }

  function dispatch(e) {
    var f = this.__ev && this.__ev[e.type];
    if (typeof f === 'function') return f(e);
  }

  function listen(el) {
    if (!el.__ev) return;
    el.__evTypes = el.__evTypes || {};
    for (var t in el.__ev) {
      if (!el.__evTypes[t]) {
        el.addEventListener(t, dispatch, t === 'wheel' ? { passive: false } : false);
        el.__evTypes[t] = 1;
      }
    }
  }

  /* ---------- render: template nodes -> fresh DOM nodes ---------- */

  function renderChildren(tplParent, scope, out, refs) {
    var kids = tplParent.childNodes;
    for (var i = 0; i < kids.length; i++) renderNode(kids[i], scope, out, refs);
  }

  function renderNode(tpl, scope, out, refs) {
    if (tpl.nodeType === 3) {
      out.push(document.createTextNode(interpolate(tpl.data, scope)));
      return;
    }
    if (tpl.nodeType !== 1) return;
    var name = tpl.localName;

    if (name === 'sc-if') {
      var cond = tpl.getAttribute('value');
      var ok = WHOLE.test(cond) ? lookup(cond.match(WHOLE)[1], scope) : interpolate(cond, scope);
      if (ok) renderChildren(tpl, scope, out, refs);
      return;
    }
    if (name === 'sc-for') {
      var src = tpl.getAttribute('list') || '';
      var list = WHOLE.test(src) ? lookup(src.match(WHOLE)[1], scope) : null;
      var as = tpl.getAttribute('as') || 'item';
      if (list && typeof list.length === 'number') {
        for (var i = 0; i < list.length; i++) {
          var s = Object.create(scope);
          s[as] = list[i];
          s.$index = i;
          renderChildren(tpl, s, out, refs);
        }
      }
      return;
    }

    var el = tpl.namespaceURI && tpl.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ? document.createElementNS(tpl.namespaceURI, tpl.tagName)
      : document.createElement(name);
    var props = null;
    var attrs = tpl.attributes;
    for (var a = 0; a < attrs.length; a++) {
      var at = attrs[a];
      var an = at.name;
      var av = at.value;
      if (an.indexOf('hint-') === 0) continue;
      var whole = av.match(WHOLE);
      if (an.length > 2 && an[0] === 'o' && an[1] === 'n' && whole) {
        el.__ev = el.__ev || {};
        el.__ev[eventType(an, tpl)] = lookup(whole[1], scope);
        continue;
      }
      if (an === 'ref' && whole) {
        var r = lookup(whole[1], scope);
        if (typeof r === 'function') refs.push([el, r]);
        continue;
      }
      var val;
      if (whole) {
        val = lookup(whole[1], scope);
        if (an === 'style' && val && typeof val === 'object') val = styleToString(val);
        if (BOOL_ATTRS[an]) {
          (props = props || {})[an] = !!val;
          if (!val) continue;
          val = '';
        } else if (val == null || val === false) {
          continue;
        } else if (val === true) {
          val = '';
        } else {
          val = String(val);
        }
      } else {
        val = av.indexOf('{{') >= 0 ? interpolate(av, scope) : av;
      }
      if (an === 'value' && /^(input|textarea|select)$/.test(name)) (props = props || {}).value = val;
      if (at.namespaceURI) el.setAttributeNS(at.namespaceURI, an, val);
      else el.setAttribute(an, val);
    }
    if (props) el.__props = props;
    listen(el);

    var children = [];
    renderChildren(name === 'template' ? tpl.content : tpl, scope, children, refs);
    for (var c = 0; c < children.length; c++) el.appendChild(children[c]);
    out.push(el);
  }

  /* ---------- morph: patch the live DOM to match fresh nodes ---------- */

  function sameKind(o, n) {
    if (o.nodeType !== n.nodeType) return false;
    if (o.nodeType !== 1) return true;
    return o.localName === n.localName && o.namespaceURI === n.namespaceURI;
  }

  function applyProps(el, props) {
    if (!props) return;
    for (var k in props) {
      if (k === 'value') {
        if (el.value !== props.value && document.activeElement !== el) el.value = props.value;
      } else if (el[k] !== props[k]) {
        el[k] = props[k];
      }
    }
  }

  function patchAttrs(o, n) {
    var i, a;
    for (i = o.attributes.length - 1; i >= 0; i--) {
      a = o.attributes[i];
      if (!n.hasAttributeNS(a.namespaceURI, a.localName)) o.removeAttributeNS(a.namespaceURI, a.localName);
    }
    for (i = 0; i < n.attributes.length; i++) {
      a = n.attributes[i];
      if (o.getAttributeNS(a.namespaceURI, a.localName) !== a.value) {
        if (a.namespaceURI) o.setAttributeNS(a.namespaceURI, a.name, a.value);
        else o.setAttribute(a.name, a.value);
      }
    }
  }

  function patch(o, n) {
    if (o.nodeType !== 1) {
      if (o.data !== n.data) o.data = n.data;
      return;
    }
    patchAttrs(o, n);
    o.__ev = n.__ev;
    listen(o);
    morphChildren(o, Array.prototype.slice.call(n.childNodes));
    applyProps(o, n.__props);
    n.__target = o;
  }

  function adopt(n) {
    // a fresh node goes live as-is; apply its properties (value/checked) through the subtree
    if (n.nodeType !== 1) return;
    applyProps(n, n.__props);
    for (var c = n.firstElementChild; c; c = c.nextElementSibling) adopt(c);
  }

  function morphChildren(parent, fresh) {
    var old = Array.prototype.slice.call(parent.childNodes);
    for (var i = 0; i < fresh.length; i++) {
      var n = fresh[i], o = old[i];
      if (!o) { parent.appendChild(n); adopt(n); }
      else if (sameKind(o, n)) patch(o, n);
      else { parent.replaceChild(n, o); adopt(n); }
    }
    for (var j = fresh.length; j < old.length; j++) parent.removeChild(old[j]);
  }

  /* ---------- component base class ---------- */

  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
  }
  DCLogic.prototype.setState = function (update, cb) {
    var next = typeof update === 'function' ? update(this.state, this.props) : update;
    if (next == null) return;
    this.__pending = this.__pending || { prevState: this.state, cbs: [] };
    this.state = Object.assign({}, this.state, next);
    if (cb) this.__pending.cbs.push(cb);
    this.__schedule();
  };
  DCLogic.prototype.forceUpdate = function (cb) {
    this.__pending = this.__pending || { prevState: this.state, cbs: [] };
    if (cb) this.__pending.cbs.push(cb);
    this.__schedule();
  };
  DCLogic.prototype.renderVals = function () { return {}; };
  DCLogic.prototype.__schedule = function () {
    var self = this;
    if (self.__queued || !self.__mounted) return;
    self.__queued = true;
    Promise.resolve().then(function () {
      self.__queued = false;
      var p = self.__pending;
      self.__pending = null;
      self.__render();
      if (self.componentDidUpdate) self.componentDidUpdate(self.props, p ? p.prevState : self.state);
      if (p) p.cbs.forEach(function (f) { f.call(self); });
    });
  };
  DCLogic.prototype.__render = function () {
    var vals;
    try { vals = this.renderVals() || {}; }
    catch (err) { console.error('[dc-lite] renderVals failed', err); return; }
    var fresh = [], refs = [];
    renderChildren(this.__tpl, vals, fresh, refs);
    morphChildren(this.__root, fresh);
    for (var i = 0; i < refs.length; i++) {
      var el = refs[i][0];
      try { refs[i][1](el.__target || el); } catch (err) { console.error('[dc-lite] ref failed', err); }
    }
  };

  /* ---------- mounting ---------- */

  function parseValue(v) {
    try { return JSON.parse(v); } catch (e) { return v; }
  }

  function mount(Component, defaults, opts) {
    opts = opts || {};
    var tplEl = document.getElementById(opts.template || 'view');
    var root = document.getElementById(opts.root || 'app');
    var props = Object.assign({}, defaults || {});
    new URLSearchParams(location.search).forEach(function (v, k) { props[k] = parseValue(v); });
    var c = new Component(props);
    c.props = props;
    c.state = c.state || {};
    c.__tpl = tplEl.content;
    c.__root = root;
    c.__render();
    c.__mounted = true;
    if (c.__pending) { c.__pending = null; }
    if (c.componentDidMount) {
      try { c.componentDidMount(); } catch (err) { console.error('[dc-lite] componentDidMount failed', err); }
    }
    if (c.__pending) c.__schedule();
    window.addEventListener('pagehide', function () { if (c.componentWillUnmount) c.componentWillUnmount(); });
    global.__dcInstance = c;
    return c;
  }

  global.DCLogic = DCLogic;
  global.DC = { mount: mount, DCLogic: DCLogic };
})(window);
