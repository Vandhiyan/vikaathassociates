// Enquiry form: opens WhatsApp or the email app with the message filled in
document.querySelectorAll('.form').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const label = n => form.elements[n].closest('label').firstChild.textContent.trim().replace(/\?$/, '');
    const text = [form.dataset.hello, '', ...['name', 'place', 'service', 'message']
      .filter(n => f.get(n)).map(n => `${label(n)}: ${f.get(n)}`)].join('\n');
    const body = encodeURIComponent(text);
    if (e.submitter && e.submitter.value === 'mail') {
      location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(form.dataset.subject)}&body=${body}`;
    } else {
      window.open(`https://wa.me/${form.dataset.wa}?text=${body}`, '_blank', 'noopener');
    }
  });
});

// Close the phone menu after choosing a link
document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => { a.closest('details').open = false; }));

// Home page: the building draws itself as you scroll, and each service marks its part in red
const svg = document.querySelector('.building');
if (svg) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 900px)');
  const links = [...document.querySelectorAll('.services a')];
  const clamp = n => Math.min(1, Math.max(0, n));
  let shown = still ? 1.3 : 0, target = shown, running = false, active = null;

  const step = () => {
    shown += (target - shown) * 0.06;
    if (target - shown < 0.003) shown = target;
    svg.style.setProperty('--p', shown.toFixed(4));
    running = shown < target;
    if (running) requestAnimationFrame(step);
  };
  const mark = slug => {
    if (slug === active) return;
    active = slug;
    svg.classList.toggle('marking', !!slug);
    svg.querySelectorAll('g').forEach(g => g.classList.toggle('on', !!slug && g.classList.contains('h-' + slug)));
    links.forEach(a => a.classList.toggle('on', a.dataset.slug === slug));
  };
  const nearest = () => {
    if (!wide.matches) return null;
    const line = innerHeight * 0.45;
    const hit = links.find(a => { const r = a.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
    if (hit) return hit.dataset.slug;
    const last = links[links.length - 1].getBoundingClientRect();
    return last.bottom <= line ? links[links.length - 1].dataset.slug : null;
  };
  const onScroll = () => {
    const reach = wide.matches ? 0.56 + scrollY / (innerHeight * 0.75)
      : clamp((innerHeight - svg.getBoundingClientRect().top) / (innerHeight * 0.75)) * 1.3;
    target = Math.max(target, Math.min(1.3, reach));
    if (!running && shown < target) { running = true; requestAnimationFrame(step); }
    mark(nearest());
  };
  links.forEach(a => {
    a.addEventListener('pointerenter', () => wide.matches && mark(a.dataset.slug));
    a.addEventListener('focus', () => wide.matches && mark(a.dataset.slug));
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
}
