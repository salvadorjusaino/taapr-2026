/* global taaprIsDarkMode, setTimeout */

// Check the color scheme preference and inject the classes if necessary.
if ( document.body.classList.contains( 'taapr-supports-dark-theme' ) ) {
	taaprDarkModeEditorInit();
}

/**
 * Adds the dark mode class once the editor loads.
 *
 * Waits for the editor to load by periodically checking for an element, then adds the classes.
 *
 * @since TAA | PR 1.0
 *
 * @param {number} attempt Track the number of tries
 * @return {void}
 */
function taaprDarkModeEditorInit( attempt ) {
	var container = document.querySelector( '.block-editor__typewriter' ),
		maxAttempts = 8;

	// Set the initial attempt if it's undefined.
	attempt = attempt || 0;

	if ( taaprIsDarkMode() ) {
		if ( null === container ) {
			// Try again.
			if ( attempt < maxAttempts ) {
				setTimeout(
					function() {
						taaprDarkModeEditorInit( attempt + 1 );
					},
					// Double the delay, give the server some time to breathe.
					25 * Math.pow( 2, attempt )
				);
			}
			return;
		}

		document.body.classList.add( 'is-dark-theme' );
		document.documentElement.classList.add( 'is-dark-theme' );
		container.classList.add( 'is-dark-theme' );
	}
}
