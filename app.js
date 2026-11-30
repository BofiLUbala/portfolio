// Builds the page from data.js. Text is inserted with textContent, never as HTML.
(function () {
  const data = window.PORTFOLIO;
  const { profile } = data;
  const $ = (id) => document.getElementById(id);

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function link(text, href, className) {
    const a = el("a", text, className);
    a.href = href;
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }

  function list(items, className) {
    const ul = el("ul", "", className);
    ul.append(...items.map((i) => el("li", i)));
    return ul;
  }

  // A project card: animation, text, tags.
  function projectCard(p, ...body) {
    const card = el("article", "", "card project");
    const canvas = el("canvas", "", "viz");
    canvas.dataset.title = p.title;
    canvas.setAttribute("aria-hidden", "true");
    const content = el("div", "", "body");
    const story = window.STORIES[p.title];
    const parts = [el("h3", p.title)];
    if (story) {
      const steps = el("ol", "", "story");
      steps.setAttribute("aria-label", "Example story");
      steps.append(...story.map((text, i) => {
        const li = el("li", "", i ? "" : "now");
        const button = el("button", text);
        button.type = "button";
        li.append(button);
        return li;
      }));
      parts.push(steps);
    }
    content.append(...parts, ...body, list(p.tags, "tags"));
    card.append(canvas, content);
    return card;
  }

  $("name").textContent = "Hi, I'm " + profile.name.split(" ")[0] + ".";
  $("role").textContent = profile.name + " · " + profile.role;
  $("intro").textContent = profile.intro;
  $("photo").src = profile.photo;
  $("photo").alt = profile.name;
  $("facts").append(...profile.facts.map((f) => el("li", f)));
  $("contacts").append(
    link("Email me", "https://mail.google.com/mail/?view=cm&to=" + profile.email, "button"),
    link("GitHub", profile.github, "button ghost"),
    link("LinkedIn", profile.linkedin, "button ghost"),
  );
  $("footer-contacts").append(
    link(profile.email, "https://mail.google.com/mail/?view=cm&to=" + profile.email, "button"),
    link("GitHub", profile.github, "button ghost"),
    link("LinkedIn", profile.linkedin, "button ghost"),
  );

  $("projects-list").append(...data.projects.map((p) => {
    const body = [el("p", p.text)];
    if (p.repo) body.push(link("View code", profile.github + "/" + p.repo, "code"));
    return projectCard(p, ...body);
  }));

  $("practice-list").append(...data.practice.map((p) => {
    const body = [list(p.items.slice(0, 3), "items")];
    const rest = p.items.slice(3);
    if (rest.length) {
      const more = el("details");
      more.append(el("summary", "Show " + rest.length + " more"), list(rest, "items"));
      body.push(more);
    }
    return projectCard(p, ...body);
  }));

  $("project-count").textContent = data.projects.length;
  $("practice-count").textContent = data.practice.reduce((n, p) => n + p.items.length, 0);

  const events = [...data.events].sort((a, b) => b.date.localeCompare(a.date));
  $("events-list").append(...events.map((e) => {
    const item = el("li");
    const date = new Date(e.date + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    item.append(el("span", date + (e.place ? " · " + e.place : ""), "when"), el("h3", e.title), el("p", e.description));
    if (/^https?:\/\//.test(e.link || "")) item.append(link("Details", e.link));
    return item;
  }));
  // The section and its menu link stay hidden until there is a first event.
  $("events").hidden = $("events-link").hidden = events.length === 0;

  $("experience-list").append(...data.experience.map((x) => {
    const item = el("li");
    item.append(el("span", x.when, "when"), el("h3", x.role), el("p", x.org));
    return item;
  }));

  $("skills-list").append(...data.skills.map((s) => {
    const card = el("article", "", "card skill");
    card.append(el("h3", s.group), list(s.items, "tags"));
    return card;
  }));

  // Highlight the menu entry of the section on screen.
  const menu = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    document.querySelectorAll("nav a").forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + entry.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section").forEach((s) => menu.observe(s));

  window.startScenes();
})();
