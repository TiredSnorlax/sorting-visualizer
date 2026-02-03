<main>
	<slot />
</main>

<style>
	:global(*) {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}

	:global(p, h1, h2, h3, h4) {
		color: white;
	}

	:global(button) {
		cursor: pointer;
		border: none;
		outline: none;
	}

	:global(main, body) {
		min-height: 100svh;
		max-width: 100svw;
		overflow-x: hidden;
		background-color: #1c1c1c;
		color: #e0e0e0;
		font-family:
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			Roboto,
			Oxygen,
			Ubuntu,
			Cantarell,
			'Open Sans',
			'Helvetica Neue',
			sans-serif;
	}
</style>
