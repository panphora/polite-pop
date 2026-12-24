export function ownPopupExamples(src) {
  return {
    element: `<dialog id="next-essay">
  <p>Want the next essay by email?</p>
  <a href="/newsletter/" data-polite-yes>Yes, send it to me</a>
  <button type="button" data-polite-no>No thanks</button>
</dialog>

<script>
  window.politePopConfig = {
    character: false,
    show: { element: { selector: '#next-essay', modal: false } },
    open: { link: '/newsletter/' },
  };
</script>
<script async src="${src}"></script>`,
    event: `<aside id="course-note" hidden>
  <p>My writing course opens next week.</p>
  <a href="/course/">See the course</a>
  <button type="button">Not now</button>
</aside>

<script>
  window.politePopConfig = {
    character: false,
    show: { event: 'course-note' },
  };
  document.addEventListener('course-note', () => {
    const note = document.getElementById('course-note');
    note.hidden = false;
    note.querySelector('a').addEventListener('click', () => PolitePop.record('opened'));
    note.querySelector('button').addEventListener('click', () => {
      note.hidden = true;
      PolitePop.record('dismissed');
    });
  });
</script>
<script async src="${src}"></script>`,
    rules: `<div id="archive-tip" popover="manual">
  <p>There are 40 more essays like this one in the archive.</p>
  <a href="/archive/" data-polite-yes>Open the archive</a>
  <button type="button" data-polite-no>Close</button>
</div>

<script>
  window.politePopConfig = {
    character: false,
    when: { reading: { seconds: 40, read: 75 } },
    waitDays: { dismissed: 30 },
    show: { element: '#archive-tip' },
    open: { link: '/archive/' },
  };
</script>
<script async src="${src}"></script>`,
  };
}
