function initialInteractionsToPerform() {
	return [];
}

function finalInteractionsToPerform() {
	return [];
}

let shadowRoot;
let focusedInput;
let chartContainer;
let hostBlurred = false;
let inputBlurred = false;

function beforeInteractions(container) {
	shadowRoot = container.attachShadow({ mode: 'open' });

	focusedInput = document.createElement('input');
	shadowRoot.appendChild(focusedInput);

	chartContainer = document.createElement('div');
	chartContainer.style.position = 'absolute';
	chartContainer.style.inset = '0';
	shadowRoot.appendChild(chartContainer);

	const chart = LightweightCharts.createChart(chartContainer, {
		layout: { attributionLogo: false },
	});
	const series = chart.addSeries(LightweightCharts.LineSeries);
	series.setData([
		{ time: '2020-01-01', value: 1 },
		{ time: '2020-01-02', value: 2 },
	]);

	const originalHostBlur = container.blur.bind(container);
	container.blur = () => {
		hostBlurred = true;
		originalHostBlur();
	};
	const originalInputBlur = focusedInput.blur.bind(focusedInput);
	focusedInput.blur = () => {
		inputBlurred = true;
		originalInputBlur();
	};
	focusedInput.focus();

	if (document.activeElement !== container || shadowRoot.activeElement !== focusedInput) {
		throw new Error('Expected document focus to retarget to the shadow host.');
	}

	return new Promise(resolve => requestAnimationFrame(resolve));
}

function afterInitialInteractions() {
	return new Promise(resolve => {
		setTimeout(() => {
			const paneCell = chartContainer.querySelector('tr:nth-of-type(1) td:nth-of-type(2)');
			const topCanvas = Array.from(paneCell.querySelectorAll('canvas'))
				.find(canvas => canvas.style.zIndex === '2');
			if (!topCanvas) {
				throw new Error('Expected the chart pane interaction canvas.');
			}

			topCanvas.dispatchEvent(new MouseEvent('mousedown', {
				bubbles: true,
				clientX: 20,
				clientY: 20,
			}));
			resolve();
		}, 600);
	});
}

function afterFinalInteractions() {
	if (!inputBlurred) {
		throw new Error('Expected chart mouse-down to blur the deep shadow active element.');
	}
	if (hostBlurred) {
		throw new Error('Chart mouse-down must not blur the shadow host.');
	}

	return Promise.resolve();
}
