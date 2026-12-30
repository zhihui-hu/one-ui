export function observeVisibility(
  element: Element,
  onChange: (visible: boolean) => void,
) {
  let inView = typeof IntersectionObserver === "undefined";
  let visible = false;
  let disposed = false;

  const update = () => {
    const next = inView && !document.hidden;
    if (disposed || next === visible) return;
    visible = next;
    onChange(next);
  };

  const observer = inView ? null : new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    update();
  });
  observer?.observe(element);
  document.addEventListener("visibilitychange", update);
  update();

  return () => {
    disposed = true;
    observer?.disconnect();
    document.removeEventListener("visibilitychange", update);
    if (visible) onChange(false);
  };
}
