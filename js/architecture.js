(() => {
    const section = document.querySelector('#architecture');
    const flow = section.querySelector('.flow');
    const steps = [...flow.children];
    const run = document.createElement('button');
    run.type = 'button';
    run.className = 'btn primary';
    section.querySelector('.architecture-head').append(run);

    const panel = document.createElement('div');
    panel.className = 'flow-detail';
    panel.id = 'flow-detail';
    panel.setAttribute('role', 'status');
    panel.setAttribute('aria-atomic', 'true');
    flow.after(panel);

    const details = steps.map((step, index) => {
        const [name, action, description, output] = step.children;
        const title = document.createElement('h3');
        title.textContent = name.textContent + ' · ' + action.textContent;
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-controls', panel.id);
        button.innerHTML = '<span class="section-number">0' + (index + 1) + '</span>';
        button.append(name, action);
        step.replaceChildren(button);
        button.onclick = () => {
            clearInterval(timer);
            timer = null;
            show(index);
        };
        return { button, title, description, output };
    });

    let current = 0;
    let timer = null;
    const last = steps.length - 1;
    function show(index) {
        current = index;
        if (current === last) {
            clearInterval(timer);
            timer = null;
        }
        flow.classList.toggle('running', !!timer);
        details.forEach(({ button }, i) => {
            button.setAttribute('aria-pressed', i === current);
            steps[i].classList.toggle('passed', i < current);
        });
        const { title, description, output } = details[current];
        panel.replaceChildren(title, description, output);
        run.textContent = timer ? 'Ⅱ  Pause' : current === last ? '↻ Replay workflow' :
            current ? '▶ Continue' : '▶ Run workflow';
    }

    run.onclick = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        } else {
            if (current === last) current = 0;
            timer = setInterval(() => show(current + 1), 5000);
        }
        show(current);
    };
    flow.classList.add('interactive');
    show(0);
})();
