<?php
/**
 * Functions and filters related to the menus.
 *
 * Makes the default WordPress navigation use an HTML structure similar
 * to the Navigation block.
 *
 * @link https://make.wordpress.org/themes/2020/07/06/printing-navigation-block-html-from-a-legacy-menu-in-themes/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */


/**
 * Custom walker for the main menu.
 */
class Walker_Main_Menu extends Walker_Nav_Menu {
    public function start_el( &$output, $item, $depth = 0, $args = null, $id = 0 ) {
        $clase_link = ! empty( $args->link_class ) ? $args->link_class : '';

        $atts           = array();
        $atts['href']   = ! empty( $item->url ) ? $item->url : '';
        $atts['class']  = $clase_link;
        if ( ! empty( $item->target ) )     { $atts['target'] = $item->target; }
        if ( ! empty( $item->xfn ) )        { $atts['rel']    = $item->xfn; }
        if ( $item->current )               { $atts['aria-current'] = 'page'; }

        $attributes = '';
        foreach ( $atts as $attr => $value ) {
            if ( '' !== $value ) {
                $attributes .= ' ' . $attr . '="' . esc_attr( $value ) . '"';
            }
        }

		$output .= $item->current ? ' <li class="twostep-nav__li twostep-nav__li--current">' : '<li class="twostep-nav__li">';

        $output .= '<a' . $attributes . '><div class="btn-content__mask"><span class="btn-content__text" data-button-anim-target="">' . esc_html( $item->title ) . '</span></div></a>';
    }
}

/**
 * Custom walker for the footer menu.
 */
class Walker_Footer_Menu extends Walker_Nav_Menu {
    public function start_el( &$output, $item, $depth = 0, $args = null, $id = 0 ) {
        $clase_link = ! empty( $args->link_class ) ? $args->link_class : '';

        $atts           = array();
        $atts['href']   = ! empty( $item->url ) ? $item->url : '';
        $atts['class']  = $clase_link;
        if ( ! empty( $item->target ) )     { $atts['target'] = $item->target; }
        if ( ! empty( $item->xfn ) )        { $atts['rel']    = $item->xfn; }
        if ( $item->current )               { $atts['aria-current'] = 'page'; }

        $attributes = '';
        foreach ( $atts as $attr => $value ) {
            if ( '' !== $value ) {
                $attributes .= ' ' . $attr . '="' . esc_attr( $value ) . '"';
            }
        }

		$output .= $item->current ? ' <li class="footer-nav__li footer-nav__li--current">' : '<li class="footer-nav__li">';

        $hover = get_post_meta( $item->ID, '_label_hover', true );

        $output .= '<a' . $attributes . '><div class="footer-nav__link-wrap"><span data-copy-clipboard-text class="footer-nav__link">' . esc_html( $item->title ) . '</span><span data-copy-clipboard-text class="footer-nav__link">' . esc_html( $hover ) . '</span></div></a>';
    }
}


/**
 * Adds a button to top-level menu items that has sub-menus.
 * An icon is added using CSS depending on the value of aria-expanded.
 *
 * @since TAA | PR 1.0
 *
 * @param string $output Nav menu item start element.
 * @param object $item   Nav menu item.
 * @param int    $depth  Depth.
 * @param object $args   Nav menu args.
 * @return string Nav menu item start element.
 */
function taapr_add_sub_menu_toggle( $output, $item, $depth, $args ) {
	if ( 'primary' === $args->theme_location
		&& 0 === $depth && in_array( 'menu-item-has-children', $item->classes, true )
	) {

		// Add toggle button.
		$output .= '<button class="sub-menu-toggle" aria-expanded="false" onClick="taaprExpandSubMenu(this)">';
		$output .= '<span class="icon-plus">' . taapr_get_icon_svg( 'ui', 'plus', 18 ) . '</span>';
		$output .= '<span class="icon-minus">' . taapr_get_icon_svg( 'ui', 'minus', 18 ) . '</span>';
		/* translators: Hidden accessibility text. */
		$output .= '<span class="screen-reader-text">' . esc_html__( 'Open menu', 'taapr' ) . '</span>';
		$output .= '</button>';
	}
	return $output;
}
add_filter( 'walker_nav_menu_start_el', 'taapr_add_sub_menu_toggle', 10, 4 );

/**
 * Detects the social network from a URL and returns the SVG code for its icon.
 *
 * @since TAA | PR 1.0
 *
 * @param string $uri  Social link.
 * @param int    $size The icon size in pixels.
 * @return string
 */
function taapr_get_social_link_svg( $uri, $size = 24 ) {
	return taapr_SVG_Icons::get_social_link_svg( $uri, $size );
}

/**
 * Displays SVG icons in the footer navigation.
 *
 * @since TAA | PR 1.0
 *
 * @param string   $item_output The menu item's starting HTML output.
 * @param WP_Post  $item        Menu item data object.
 * @param int      $depth       Depth of the menu. Used for padding.
 * @param stdClass $args        An object of wp_nav_menu() arguments.
 * @return string The menu item output with social icon.
 */
function taapr_nav_menu_social_icons( $item_output, $item, $depth, $args ) {
	// Change SVG icon inside social links menu if there is supported URL.
	if ( 'footer' === $args->theme_location ) {
		$svg = taapr_get_social_link_svg( $item->url, 24 );
		if ( ! empty( $svg ) ) {
			$item_output = str_replace( $args->link_before, $svg, $item_output );
		}
	}

	return $item_output;
}

add_filter( 'walker_nav_menu_start_el', 'taapr_nav_menu_social_icons', 10, 4 );

/**
 * Filters the arguments for a single nav menu item.
 *
 * @since TAA | PR 1.0
 *
 * @param stdClass $args  An object of wp_nav_menu() arguments.
 * @param WP_Post  $item  Menu item data object.
 * @param int      $depth Depth of menu item. Used for padding.
 * @return stdClass
 */
function taapr_add_menu_description_args( $args, $item, $depth ) {
	if ( '</span>' !== $args->link_after ) {
		$args->link_after = '';
	}

	if ( 0 === $depth && isset( $item->description ) && $item->description ) {
		// The extra <span> element is here for styling purposes: Allows the description to not be underlined on hover.
		$args->link_after = '<p class="menu-item-description"><span>' . $item->description . '</span></p>';
	}

	return $args;
}
add_filter( 'nav_menu_item_args', 'taapr_add_menu_description_args', 10, 3 );



/*add_filter( 'nav_menu_css_class', function ( $classes ) {
	$classes[] = 'menu__item twostep-nav__li';
    $permitidas = array( 'menu-item', 'current-menu-item', 'menu-item-has-children' );
    return array_values( array_intersect( $classes, $permitidas ) );
}, PHP_INT_MAX );*/

add_filter( 'nav_menu_css_class', function ( $classes, $item, $args, $depth ) {
    $classes[] = 'twostep-nav__li';
	$permitidas = array( 'current-menu-item', 'twostep-nav__li' );
    return array_values( array_intersect( $classes, $permitidas ) );
    // return $classes;
}, 10, 4 );
