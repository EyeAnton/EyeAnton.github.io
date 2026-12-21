(() => {
  const group = document.querySelector('.choice-group');
  const result = document.querySelector('.choice-result');
  const branches = {
    search: 'Anna finds a cup of coffee that’s still warm. “Someone was here just recently.”',
    ask: 'James admits that an unsigned message sent him here, too. It promised proof that could clear his name.',
    leave: 'Anna reaches for the door, hesitates, then stays. “Don’t mistake this for kindness. I just hate loose ends.”'
  };
  if (group && result) group.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-choice]');
    if (!button || !branches[button.dataset.choice]) return;
    group.querySelectorAll('button').forEach((candidate) => candidate.setAttribute('aria-pressed', String(candidate === button)));
    result.textContent = branches[button.dataset.choice];
  });
})();
