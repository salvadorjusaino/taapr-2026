/**
 * File primary-navigation.js.
 *
 * Required to open and close the mobile navigation.
 */

/**
 * Toggles an attribute's value
 *
 * @since TAA | PR 1.0
 *
 * @param {Element} el - The element.
 * @param {boolean} withListeners - Whether we want to add/remove listeners or not.
 */
function taaprToggleAriaExpanded(el, withListeners) {

	const abrir = tween.reversed();

	if ( 'true' !== el.getAttribute( 'aria-expanded' ) ) {
		el.setAttribute( 'aria-expanded', 'true' );
	} else {
		tween.reversed(!abrir);
		el.setAttribute( 'aria-expanded', 'false' );
	}
}

function taaprCollapseMenuOnClickOutside( event ) {
	if ( ! document.getElementById( 'site-navigation' ).contains( event.target ) ) {
		document.getElementById( 'site-navigation' ).querySelectorAll( '.sub-menu-toggle' ).forEach( function( button ) {
			button.setAttribute( 'aria-expanded', 'false' );
		} );
	}
}

/**
 * Changes the position of submenus so they always fit the screen horizontally.
 *
 * @since TAA | PR 1.0
 *
 * @param {Element} li - The li element.
 */
function taaprSubmenuPosition( li ) {
	var subMenu = li.querySelector( 'ul.sub-menu' ),
		rect,
		right,
		left,
		windowWidth;

	if ( ! subMenu ) {
		return;
	}

	rect = subMenu.getBoundingClientRect();
	right = Math.round( rect.right );
	left = Math.round( rect.left );
	windowWidth = Math.round( window.innerWidth );

	if ( right > windowWidth ) {
		subMenu.classList.add( 'submenu-reposition-right' );
	} else if ( document.body.classList.contains( 'rtl' ) && left < 0 ) {
		subMenu.classList.add( 'submenu-reposition-left' );
	}
}

/**
 * Handles clicks on submenu toggles.
 *
 * @since TAA | PR 1.0
 *
 * @param {Element} el - The element.
 */
function taaprExpandSubMenu( el ) { // jshint ignore:line
	// Close other expanded items.
	el.closest( 'nav' ).querySelectorAll( '.sub-menu-toggle' ).forEach( function( button ) {
		if ( button !== el ) {
			button.setAttribute( 'aria-expanded', 'false' );
		}
	} );

	// Toggle aria-expanded on the button.
	taaprToggleAriaExpanded( el, true );

	// On tab-away collapse the menu.
	el.parentNode.querySelectorAll( 'ul > li:last-child > a' ).forEach( function( linkEl ) {
		linkEl.addEventListener( 'blur', function( event ) {
			if ( ! el.parentNode.contains( event.relatedTarget ) ) {
				el.setAttribute( 'aria-expanded', 'false' );
			}
		} );
	} );
}

( function() {
	/**
	 * Menu Toggle Behaviors
	 *
	 * @since TAA | PR 1.0
	 *
	 * @param {string} id - The ID.
	 */
	var navMenu = function( id ) {
		var wrapper = document.body, // this is the element to which a CSS class is added when a mobile nav menu is open
			header = document.querySelector('.has-menu'),
			buttonMenu = document.querySelector('.header__toggle-btn' ),
			headerToggle = document.querySelector('.header__toggle'),
			headerDrawer = document.querySelector('.header__drawer'),
			headerDrawerContent = document.querySelector('.header__drawer-content'),
			headerOverlay = document.querySelector('.header__overlay');

		// If there's no nav menu, none of this is necessary.
		if ( ! header ) {
			return;
		}

		const tween = gsap.to(headerDrawer, {
			height: "auto",
			duration: 0.5,
			ease: "power2.out",
			paused: true,
			reversed: true
		});

		if (buttonMenu ) {
			buttonMenu.onclick = function () {

				console.log('Mobile menu toggle clicked');
				header.classList.toggle('is--open');
				headerToggle.classList.toggle('header--open');
				headerDrawer.classList.toggle('drawer-is-open');
				headerOverlay.classList.toggle('overlay-is-open');

				const abrir = tween.reversed();
				tween.reversed(!abrir);
				buttonMenu.setAttribute("aria-expanded", abrir ? "true" : "false");

				//taaprToggleAriaExpanded(header, true);

				/*wrapper.classList.toggle( id + '-navigation-open' );
				wrapper.classList.toggle( 'lock-scrolling' );
				taaprToggleAriaExpanded( buttonMenu );
				buttonMenu.focus();
				*/
			};
		}

		// Add aria-controls attributes to primary sub-menu.
		var subMenus = document.querySelectorAll( '.primary-menu-container .sub-menu' );
		subMenus.forEach( function( subMenu, index ) {
			var parentLi = subMenu.closest( 'li.menu-item-has-children' );
			subMenu.id = 'sub-menu-' + ( index + 1 );
			if ( parentLi ) {
				var parentLink = parentLi.querySelector( 'button' );
				if ( parentLink ) {
					parentLink.setAttribute( 'aria-controls', subMenu.id );
				}
			}
		} );

	};

	document.addEventListener( 'DOMContentLoaded', function() {
		new navMenu( 'primary' );
	} );
}());


/**
 * Two-step scaling navigation.
 *
 * Reverse engineered from `assets/js/61833.js`.
 *
 * Markup expectations:
 * - A navigation root element: `[data-twostep-nav]`
 * - A status element: `[data-nav-status]` (this file toggles its `data-nav-status`)
 * - Toggle buttons: `[data-nav-toggle="toggle"]`
 * - Close buttons: `[data-nav-toggle="close"]`
 */
function initTwostepScalingNavigation() {
	const navRoot = document.querySelector("[data-twostep-nav]");
	const statusEl = document.querySelector("[data-nav-status]");

	if (!navRoot || !statusEl) return;
	if (navRoot.__navInit) return;

	navRoot.__navInit = true;

	const setStatus = (value) => statusEl.setAttribute("data-nav-status", value);
	const isActive = () => statusEl.getAttribute("data-nav-status") === "active";

	const open = () => setStatus("active");
	const close = () => setStatus("not-active");
	const toggle = () => (isActive() ? close() : open());

	document
		.querySelectorAll('[data-nav-toggle="toggle"]')
		.forEach((el) => el.addEventListener("click", toggle));

	document
		.querySelectorAll('[data-nav-toggle="close"]')
		.forEach((el) => el.addEventListener("click", close));

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && isActive()) close();
	});
}

// Optional convenience: auto-init when loaded in the browser.
if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initTwostepScalingNavigation);
} else {
	initTwostepScalingNavigation();
}
