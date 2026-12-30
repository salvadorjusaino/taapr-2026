<?php
/**
 * Functions which enhance the theme by hooking into WordPress
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

/**
 * Adds custom classes to the array of body classes.
 *
 * @since TAA | PR 1.0
 *
 * @param array $classes Classes for the body element.
 * @return string[] Body classes with theme-specific additions.
 */
function taapr_body_classes( $classes ) {

	// Helps detect if JS is enabled or not.
	$classes[] = 'no-js';

	// Adds `singular` to singular pages, and `hfeed` to all other pages.
	$classes[] = is_singular() ? 'singular' : 'hfeed';

	// Add a body class if main navigation is active.
	if ( has_nav_menu( 'primary' ) ) {
		$classes[] = 'has-main-navigation';
	}

	// Add a body class if there are no footer widgets.
	if ( ! is_active_sidebar( 'sidebar-1' ) ) {
		$classes[] = 'no-widgets';
	}

	/*$remove = array( 'no-js', 'blog', 'logged-in', 'hfeed', 'wp-embed-responsive', 'wp-theme-' . get_template() );
    return array_diff( $classes, $remove );*/

	$permitted = array( 'home', 'category', 'archive', 'page', 'single');
    return array_values( array_intersect( $classes, $permitted ) );
}

add_filter( 'body_class', 'taapr_body_classes' );


// Desactiva las Speculation Rules de WordPress
add_filter( 'wp_speculation_rules_configuration', '__return_null' );


/**
 * Adds custom class to the array of posts classes.
 *
 * @since TAA | PR 1.0
 *
 * @param array $classes An array of CSS classes.
 * @return string[] Post classes with 'entry' class added.
 */
function taapr_post_classes( $classes ) {
	$classes[] = 'entry';

	return $classes;
}
// add_filter( 'post_class', 'taapr_post_classes', 10, 3 );

add_filter( 'post_class', function ( $classes ) {
    return array_values( array_intersect( $classes, array( 'type-post', 'type-page' ) ) );
}, PHP_INT_MAX );


/**
 * Adds a pingback url auto-discovery header for single posts, pages, or attachments.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function taapr_pingback_header() {
	if ( is_singular() && pings_open() ) {
		echo '<link rel="pingback" href="', esc_url( get_bloginfo( 'pingback_url' ) ), '">';
	}
}
add_action( 'wp_head', 'taapr_pingback_header' );

/**
 * Changes comment form default fields.
 *
 * @since TAA | PR 1.0
 *
 * @param array $defaults The form defaults.
 * @return array Comment form defaults with adjusted textarea height.
 */
function taapr_comment_form_defaults( $defaults ) {

	// Adjust height of comment form.
	$defaults['comment_field'] = preg_replace( '/rows="\d+"/', 'rows="5"', $defaults['comment_field'] );

	return $defaults;
}
add_filter( 'comment_form_defaults', 'taapr_comment_form_defaults' );

/**
 * Determines if post thumbnail can be displayed.
 *
 * @since TAA | PR 1.0
 *
 * @return bool
 */
function taapr_can_show_post_thumbnail() {
	/**
	 * Filters whether post thumbnail can be displayed.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @param bool $show_post_thumbnail Whether to show post thumbnail.
	 */
	return apply_filters(
		'taapr_can_show_post_thumbnail',
		! post_password_required() && ! is_attachment() && has_post_thumbnail()
	);
}

/**
 * Returns the size for avatars used in the theme.
 *
 * @since TAA | PR 1.0
 *
 * @return int
 */
function taapr_get_avatar_size() {
	return 60;
}

/**
 * Creates continue reading text.
 *
 * @since TAA | PR 1.0
 */
function taapr_continue_reading_text() {
	$continue_reading = sprintf(
		/* translators: %s: Post title. Only visible to screen readers. */
		esc_html__( 'Continue reading %s', 'taapr' ),
		the_title( '<span class="screen-reader-text">', '</span>', false )
	);

	return $continue_reading;
}

/**
 * Creates the continue reading link for excerpt.
 *
 * @since TAA | PR 1.0
 */
function taapr_continue_reading_link_excerpt() {
	if ( ! is_admin() ) {
		return '&hellip; <a class="more-link" href="' . esc_url( get_permalink() ) . '">' . taapr_continue_reading_text() . '</a>';
	}
}

// Filter the excerpt more link.
add_filter( 'excerpt_more', 'taapr_continue_reading_link_excerpt' );

/**
 * Creates the continue reading link.
 *
 * @since TAA | PR 1.0
 */
function taapr_continue_reading_link() {
	if ( ! is_admin() ) {
		return '<div class="more-link-container"><a class="more-link" href="' . esc_url( get_permalink() ) . '#more-' . esc_attr( get_the_ID() ) . '">' . taapr_continue_reading_text() . '</a></div>';
	}
}

// Filter the content more link.
add_filter( 'the_content_more_link', 'taapr_continue_reading_link' );

if ( ! function_exists( 'taapr_post_title' ) ) {
	/**
	 * Adds a title to posts and pages that are missing titles.
	 *
	 * @since TAA | PR 1.0
	 * @since Twenty Twenty-One 2.9 Only applies the filter on the front end.
	 *
	 * @param string $title The title.
	 * @return string
	 */
	function taapr_post_title( $title ) {
		if ( is_admin() ) {
			return $title;
		}

		return '' === $title ? esc_html_x( 'Untitled', 'Added on the front end to posts and pages that are missing titles', 'taapr' ) : $title;
	}
}
add_filter( 'the_title', 'taapr_post_title' );

/**
 * Gets the SVG code for a given icon.
 *
 * @since TAA | PR 1.0
 *
 * @param string $group The icon group.
 * @param string $icon  The icon.
 * @param int    $size  The icon size in pixels.
 * @return string SVG code for the requested icon.
 */
function taapr_get_icon_svg( $group, $icon, $size = 24 ) {
	return taapr_SVG_Icons::get_svg( $group, $icon, $size );
}

/**
 * Changes the default navigation arrows to svg icons
 *
 * @since TAA | PR 1.0
 *
 * @param string $calendar_output The generated HTML of the calendar.
 * @return string Calendar HTML with SVG navigation arrows.
 */
function taapr_change_calendar_nav_arrows( $calendar_output ) {
	$calendar_output = str_replace( '&laquo; ', is_rtl() ? taapr_get_icon_svg( 'ui', 'arrow_right' ) : taapr_get_icon_svg( 'ui', 'arrow_left' ), $calendar_output );
	$calendar_output = str_replace( ' &raquo;', is_rtl() ? taapr_get_icon_svg( 'ui', 'arrow_left' ) : taapr_get_icon_svg( 'ui', 'arrow_right' ), $calendar_output );
	return $calendar_output;
}
add_filter( 'get_calendar', 'taapr_change_calendar_nav_arrows' );

/**
 * Gets custom CSS.
 *
 * Return CSS for non-latin language, if available, or null
 *
 * @since TAA | PR 1.0
 *
 * @param string $type Whether to return CSS for the "front-end", "block-editor", or "classic-editor".
 * @return string CSS styles for non-Latin languages based on the site locale.
 */
function taapr_get_non_latin_css( $type = 'front-end' ) {

	// Fetch site locale.
	$locale = get_bloginfo( 'language' );

	/**
	 * Filters the fallback fonts for non-latin languages.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @param array $font_family An array of locales and font families.
	 */
	$font_family = apply_filters(
		'taapr_get_localized_font_family_types',
		array(

			// Arabic.
			'ar'    => array( 'Tahoma', 'Arial', 'sans-serif' ),
			'ary'   => array( 'Tahoma', 'Arial', 'sans-serif' ),
			'azb'   => array( 'Tahoma', 'Arial', 'sans-serif' ),
			'ckb'   => array( 'Tahoma', 'Arial', 'sans-serif' ),
			'fa-IR' => array( 'Tahoma', 'Arial', 'sans-serif' ),
			'haz'   => array( 'Tahoma', 'Arial', 'sans-serif' ),
			'ps'    => array( 'Tahoma', 'Arial', 'sans-serif' ),

			// Chinese Simplified (China) - Noto Sans SC.
			'zh-CN' => array( '\'PingFang SC\'', '\'Helvetica Neue\'', '\'Microsoft YaHei New\'', '\'STHeiti Light\'', 'sans-serif' ),

			// Chinese Traditional (Taiwan) - Noto Sans TC.
			'zh-TW' => array( '\'PingFang TC\'', '\'Helvetica Neue\'', '\'Microsoft YaHei New\'', '\'STHeiti Light\'', 'sans-serif' ),

			// Chinese (Hong Kong) - Noto Sans HK.
			'zh-HK' => array( '\'PingFang HK\'', '\'Helvetica Neue\'', '\'Microsoft YaHei New\'', '\'STHeiti Light\'', 'sans-serif' ),

			// Cyrillic.
			'bel'   => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'bg-BG' => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'kk'    => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'mk-MK' => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'mn'    => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'ru-RU' => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'sah'   => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'sr-RS' => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'tt-RU' => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),
			'uk'    => array( '\'Helvetica Neue\'', 'Helvetica', '\'Segoe UI\'', 'Arial', 'sans-serif' ),

			// Devanagari.
			'bn-BD' => array( 'Arial', 'sans-serif' ),
			'hi-IN' => array( 'Arial', 'sans-serif' ),
			'mr'    => array( 'Arial', 'sans-serif' ),
			'ne-NP' => array( 'Arial', 'sans-serif' ),

			// Greek.
			'el'    => array( '\'Helvetica Neue\', Helvetica, Arial, sans-serif' ),

			// Gujarati.
			'gu'    => array( 'Arial', 'sans-serif' ),

			// Hebrew.
			'he-IL' => array( '\'Arial Hebrew\'', 'Arial', 'sans-serif' ),

			// Japanese.
			'ja'    => array( 'sans-serif' ),

			// Korean.
			'ko-KR' => array( '\'Apple SD Gothic Neo\'', '\'Malgun Gothic\'', '\'Nanum Gothic\'', 'Dotum', 'sans-serif' ),

			// Thai.
			'th'    => array( '\'Sukhumvit Set\'', '\'Helvetica Neue\'', 'Helvetica', 'Arial', 'sans-serif' ),

			// Vietnamese.
			'vi'    => array( '\'Libre Franklin\'', 'sans-serif' ),

		)
	);

	// Return if the selected language has no fallback fonts.
	if ( empty( $font_family[ $locale ] ) ) {
		return '';
	}

	/**
	 * Filters the elements to apply fallback fonts to.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @param array $elements An array of elements for "front-end", "block-editor", or "classic-editor".
	 */
	$elements = apply_filters(
		'taapr_get_localized_font_family_elements',
		array(
			'front-end'      => array( 'body', 'input', 'textarea', 'button', '.button', '.faux-button', '.wp-block-button__link', '.wp-block-file__button', '.has-drop-cap:not(:focus)::first-letter', '.entry-content .wp-block-archives', '.entry-content .wp-block-categories', '.entry-content .wp-block-cover-image', '.entry-content .wp-block-latest-comments', '.entry-content .wp-block-latest-posts', '.entry-content .wp-block-pullquote', '.entry-content .wp-block-quote.is-large', '.entry-content .wp-block-quote.is-style-large', '.entry-content .wp-block-archives *', '.entry-content .wp-block-categories *', '.entry-content .wp-block-latest-posts *', '.entry-content .wp-block-latest-comments *', '.entry-content p', '.entry-content ol', '.entry-content ul', '.entry-content dl', '.entry-content dt', '.entry-content cite', '.entry-content figcaption', '.entry-content .wp-caption-text', '.comment-content p', '.comment-content ol', '.comment-content ul', '.comment-content dl', '.comment-content dt', '.comment-content cite', '.comment-content figcaption', '.comment-content .wp-caption-text', '.widget_text p', '.widget_text ol', '.widget_text ul', '.widget_text dl', '.widget_text dt', '.widget-content .rssSummary', '.widget-content cite', '.widget-content figcaption', '.widget-content .wp-caption-text' ),
			'block-editor'   => array( '.editor-styles-wrapper > *', '.editor-styles-wrapper p', '.editor-styles-wrapper ol', '.editor-styles-wrapper ul', '.editor-styles-wrapper dl', '.editor-styles-wrapper dt', '.editor-post-title__block .editor-post-title__input', '.editor-styles-wrapper .wp-block h1', '.editor-styles-wrapper .wp-block h2', '.editor-styles-wrapper .wp-block h3', '.editor-styles-wrapper .wp-block h4', '.editor-styles-wrapper .wp-block h5', '.editor-styles-wrapper .wp-block h6', '.editor-styles-wrapper .has-drop-cap:not(:focus)::first-letter', '.editor-styles-wrapper cite', '.editor-styles-wrapper figcaption', '.editor-styles-wrapper .wp-caption-text' ),
			'classic-editor' => array( 'body#tinymce.wp-editor', 'body#tinymce.wp-editor p', 'body#tinymce.wp-editor ol', 'body#tinymce.wp-editor ul', 'body#tinymce.wp-editor dl', 'body#tinymce.wp-editor dt', 'body#tinymce.wp-editor figcaption', 'body#tinymce.wp-editor .wp-caption-text', 'body#tinymce.wp-editor .wp-caption-dd', 'body#tinymce.wp-editor cite', 'body#tinymce.wp-editor table' ),
		)
	);

	// Return if the specified type doesn't exist.
	if ( empty( $elements[ $type ] ) ) {
		return '';
	}

	// Include file if function doesn't exist.
	if ( ! function_exists( 'taapr_generate_css' ) ) {
		require_once get_theme_file_path( 'inc/custom-css.php' );
	}

	// Return the specified styles.
	return taapr_generate_css(
		implode( ',', $elements[ $type ] ),
		'font-family',
		implode( ',', $font_family[ $locale ] ),
		'',
		'',
		false
	);
}

/**
 * Prints the first instance of a block in the content, and then break away.
 *
 * @since TAA | PR 1.0
 *
 * @param string      $block_name The full block type name, or a partial match.
 *                                Example: `core/image`, `core-embed/*`.
 * @param string|null $content    The content to search in. Use null for get_the_content().
 * @param int         $instances  How many instances of the block will be printed (max). Default  1.
 * @return bool Returns true if a block was located & printed, otherwise false.
 */
function taapr_print_first_instance_of_block( $block_name, $content = null, $instances = 1 ) {
	$instances_count = 0;
	$blocks_content  = '';

	if ( ! $content ) {
		$content = get_the_content();
	}

	// Parse blocks in the content.
	$blocks = parse_blocks( $content );

	// Loop blocks.
	foreach ( $blocks as $block ) {

		// Confidence check.
		if ( ! isset( $block['blockName'] ) ) {
			continue;
		}

		// Check if this the block matches the $block_name.
		$is_matching_block = false;

		// If the block ends with *, try to match the first portion.
		if ( '*' === $block_name[-1] ) {
			$is_matching_block = 0 === strpos( $block['blockName'], rtrim( $block_name, '*' ) );
		} else {
			$is_matching_block = $block_name === $block['blockName'];
		}

		if ( $is_matching_block ) {
			// Increment count.
			++$instances_count;

			// Add the block HTML.
			$blocks_content .= render_block( $block );

			// Break the loop if the $instances count was reached.
			if ( $instances_count >= $instances ) {
				break;
			}
		}
	}

	if ( $blocks_content ) {
		/** This filter is documented in wp-includes/post-template.php */
		echo apply_filters( 'the_content', $blocks_content );
		return true;
	}

	return false;
}

/**
 * Retrieves protected post password form content.
 *
 * @since TAA | PR 1.0
 * @since Twenty Twenty-One 1.4 Corrected parameter name for `$output`,
 *                              added the `$post` parameter.
 *
 * @param string      $output The password form HTML output.
 * @param int|WP_Post $post   Optional. Post ID or WP_Post object. Default is global $post.
 * @return string HTML content for password form for password protected post.
 */
function taapr_password_form( $output, $post = 0 ) {
	$post   = get_post( $post );
	$label  = 'pwbox-' . ( empty( $post->ID ) ? wp_rand() : $post->ID );
	$output = '<p class="post-password-message">' . esc_html__( 'This content is password protected. Please enter a password to view.', 'taapr' ) . '</p>
	<form action="' . esc_url( site_url( 'wp-login.php?action=postpass', 'login_post' ) ) . '" class="post-password-form" method="post">
	<label class="post-password-form__label" for="' . esc_attr( $label ) . '">' . esc_html_x( 'Password', 'Post password form', 'taapr' ) . '</label><input class="post-password-form__input" name="post_password" id="' . esc_attr( $label ) . '" type="password" spellcheck="false" size="20" /><input type="submit" class="post-password-form__submit" name="' . esc_attr_x( 'Submit', 'Post password form', 'taapr' ) . '" value="' . esc_attr_x( 'Enter', 'Post password form', 'taapr' ) . '" /></form>
	';
	return $output;
}
add_filter( 'the_password_form', 'taapr_password_form', 10, 2 );

/**
 * Filters the list of attachment image attributes.
 *
 * @since TAA | PR 1.0
 *
 * @param string[]     $attr       Array of attribute values for the image markup, keyed by attribute name.
 *                                 See wp_get_attachment_image().
 * @param WP_Post      $attachment Image attachment post.
 * @param string|int[] $size       Requested image size. Can be any registered image size name, or
 *                                 an array of width and height values in pixels (in that order).
 * @return string[] The filtered attributes for the image markup.
 */
function taapr_get_attachment_image_attributes( $attr, $attachment, $size ) {

	if ( is_admin() ) {
		return $attr;
	}

	if ( isset( $attr['class'] ) && false !== strpos( $attr['class'], 'custom-logo' ) ) {
		return $attr;
	}

	$width  = false;
	$height = false;

	if ( is_array( $size ) ) {
		$width  = (int) $size[0];
		$height = (int) $size[1];
	} elseif ( $attachment && is_object( $attachment ) && $attachment->ID ) {
		$meta = wp_get_attachment_metadata( $attachment->ID );
		if ( isset( $meta['width'] ) && isset( $meta['height'] ) ) {
			$width  = (int) $meta['width'];
			$height = (int) $meta['height'];
		}
	}

	if ( $width && $height ) {

		// Add style.
		$attr['style'] = isset( $attr['style'] ) ? $attr['style'] : '';
		$attr['style'] = 'width:100%;height:' . round( 100 * $height / $width, 2 ) . '%;max-width:' . $width . 'px;' . $attr['style'];
	}

	return $attr;
}
add_filter( 'wp_get_attachment_image_attributes', 'taapr_get_attachment_image_attributes', 10, 3 );

/*
add_filter( 'the_content', function ( $content ) {
    return str_replace( '<img ', '<img loading="lazy" ', $content );
}, 20 );*/

/**
 * Removes WordPress emojis.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function quitar_emojis_wordpress() {
    // Quita el script y los estilos de emojis en el front-end y el admin
    remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
    remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
    remove_action( 'wp_print_styles', 'print_emoji_styles' );
    remove_action( 'admin_print_styles', 'print_emoji_styles' );

    // Quita la conversión de emojis en feeds y correos
    remove_filter( 'the_content_feed', 'wp_staticize_emoji' );
    remove_filter( 'comment_text_rss', 'wp_staticize_emoji' );
    remove_filter( 'wp_mail', 'wp_staticize_emoji_for_email' );

    // Quita el editor TinyMCE de emojis
    add_filter( 'tiny_mce_plugins', function ( $plugins ) {
        return is_array( $plugins ) ? array_diff( $plugins, array( 'wpemoji' ) ) : array();
    } );

    // Quita el DNS prefetch a s.w.org
    add_filter( 'wp_resource_hints', function ( $urls, $relation_type ) {
        if ( 'dns-prefetch' === $relation_type ) {
            $urls = array_filter( $urls, function ( $url ) {
                return false === strpos( $url, 's.w.org' );
            } );
        }
        return $urls;
    }, 10, 2 );
}
add_action( 'init', 'quitar_emojis_wordpress' );

/**
 * Removes WordPress global styles.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function quitar_global_styles() {
    // Remove the <style id="global-styles-inline-css">
    wp_dequeue_style( 'global-styles' );

    // Also remove the preset styles that are loaded in the footer
    remove_action( 'wp_enqueue_scripts', 'wp_enqueue_global_styles' );
    remove_action( 'wp_footer', 'wp_enqueue_global_styles', 1 );

    // Remove the SVG (duotone) filters that WordPress injects into the body
    remove_action( 'wp_body_open', 'wp_global_styles_render_svg_filters' );
    remove_action( 'in_admin_header', 'wp_global_styles_render_svg_filters' );
}
add_action( 'wp_enqueue_scripts', 'quitar_global_styles', 100 );

/**
 * Removes the inline styles of WordPress blocks.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function quitar_estilos_inline_bloques() {
    $handles = array(
        'classic-theme-styles',
        'wp-block-library',
        'wp-block-library-theme',
        'wp-block-group',
        'wp-block-search',
        'wp-block-paragraph',
        'wp-block-latest-posts',
        'wp-block-latest-comments',
        'wp-block-heading',
        'wp-block-categories',
        'wp-block-archives',
        'wp-img-auto-sizes-contain',
    );

    foreach ( $handles as $handle ) {
        wp_dequeue_style( $handle );
    }
}
// Styles enqueued in the head
add_action( 'wp_enqueue_scripts', 'quitar_estilos_inline_bloques', 100 );
// Block styles that WordPress enqueues when rendering content (printed in the footer)
add_action( 'wp_footer', 'quitar_estilos_inline_bloques', 1 );

// Fix for auto-sizes (depending on the WordPress version it hooks in one way or another)
remove_action( 'wp_head', 'wp_print_auto_sizes_contain_css_fix', 1 );
remove_action( 'wp_enqueue_scripts', 'wp_enqueue_img_auto_sizes_contain_css_fix', 1 );


/**
 * Removes JSON links and other metadata from the WordPress document head.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function quitar_wp_json_del_head() {
    // Remove the REST API discovery link and JSON alternate links.
    remove_action( 'wp_head', 'rest_output_link_wp_head', 10 );

    // Remove the same link from the HTTP header.
    remove_action( 'template_redirect', 'rest_output_link_header', 11 );

    // Remove oEmbed discovery links, which point to /wp-json/oembed/1.0/embed.
    remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );

	remove_action( 'wp_head', 'rsd_link' );                      // Really Simple Discovery
	remove_action( 'wp_head', 'wlwmanifest_link' );              // Windows Live Writer
	remove_action( 'wp_head', 'wp_generator' );                  // WordPress version
	remove_action( 'wp_head', 'wp_shortlink_wp_head', 10 );      // Shortlink, e.g. ?p=123
	remove_action( 'wp_head', 'feed_links_extra', 3 );           // Category and comment feeds
}
add_action( 'init', 'quitar_wp_json_del_head' );


add_action( 'wp_enqueue_scripts', function () {
    wp_dequeue_style( 'core-block-supports' );
    wp_deregister_style( 'core-block-supports' );
}, 100 );


function quitar_estilos_inline_bloques_extra() {
    $handles = array(
        'wp-block-cover',
        'wp-block-list',
        'wp-block-buttons',
        'wp-block-button',
        'core-block-supports',
    );

    foreach ( $handles as $handle ) {
        wp_dequeue_style( $handle );
    }
}
add_action( 'wp_enqueue_scripts', 'quitar_estilos_inline_bloques_extra', 100 );
add_action( 'wp_footer', 'quitar_estilos_inline_bloques_extra', 1 );

// Evita que se imprima en el head/footer
remove_action( 'wp_footer', 'wp_enqueue_stored_styles', 1 );
remove_action( 'wp_enqueue_scripts', 'wp_enqueue_stored_styles' );
remove_action( 'wp_head', 'wp_enqueue_stored_styles' );

add_filter( 'wp_style_engine_get_stylesheet_from_context', '__return_empty_string', 100 );


// Quita jQuery Migrate del front-end (el admin lo conserva)
add_action( 'wp_default_scripts', function ( $scripts ) {
    if ( is_admin() || ! isset( $scripts->registered['jquery'] ) ) {
        return;
    }

    $scripts->registered['jquery']->deps = array_diff(
        $scripts->registered['jquery']->deps,
        array( 'jquery-migrate' )
    );

	foreach ( array( 'jquery', 'jquery-core', 'jquery-migrate' ) as $handle ) {
        if ( isset( $scripts->registered[ $handle ] ) ) {
            $scripts->add_data( $handle, 'group', 1 ); // 1 = footer
        }
    }
} );

if ( ! function_exists( 'taapr_get_attachment_image_full_clean' ) ) {
	/**
	 * Devuelve una imagen de attachment (img) en tamaño full,
	 * solo con src (sin srcset, sizes ni style).
	 *
	 * @param int    $attachment_id ID del attachment.
	 * @param string $class         Clase CSS para la imagen.
	 * @param string $alt           Alt opcional (si viene vacío se intenta obtener del attachment).
	 * @return string|false HTML de la imagen o false si no se puede generar.
	 */
	function taapr_get_attachment_image_full_clean( $attachment_id, $class = 'attachment-full size-full', $alt = '' ) {

		$attachment_id = absint( $attachment_id );

		if ( ! $attachment_id || 'attachment' !== get_post_type( $attachment_id ) ) {
			return false;
		}

		$alt = (string) $alt;
		if ( '' === $alt ) {
			$alt = (string) get_post_meta( $attachment_id, '_wp_attachment_image_alt', true );
			if ( '' === $alt ) {
				$alt = get_the_title( $attachment_id );
			}
		}

		$limpiar_atributos = static function ( $attr ) {
			unset( $attr['srcset'], $attr['sizes'], $attr['style'] );
			return $attr;
		};

		add_filter( 'wp_calculate_image_srcset', '__return_false', 99 );
		add_filter( 'wp_get_attachment_image_attributes', $limpiar_atributos, 99 );

		$html = wp_get_attachment_image(
			$attachment_id,
			'full',
			false,
			array(
				'alt'   => wp_strip_all_tags( $alt ),
				'class' => $class,
			)
		);

		remove_filter( 'wp_calculate_image_srcset', '__return_false', 99 );
		remove_filter( 'wp_get_attachment_image_attributes', $limpiar_atributos, 99 );

		return $html ? $html : false;
	}
}



if ( ! function_exists( 'taapr_the_featured_image_full' ) ) {
	/**
	 * Imprime la imagen destacada de un post en su tamaño original,
	 * solo con src (sin srcset, sizes ni style).
	 *
	 * @param int $post_id ID del post.
	 * @return bool True si imprimió la imagen, false en caso contrario.
	 */
	function taapr_the_featured_image_full( $post_id, $class = 'attachment-full size-full' ) {
		$post_id = absint( $post_id );

		if ( ! $post_id || ! get_post( $post_id ) || ! has_post_thumbnail( $post_id ) ) {
			return false;
		}

		$thumbnail_id = get_post_thumbnail_id( $post_id );
		$alt          = get_post_meta( $thumbnail_id, '_wp_attachment_image_alt', true );

		if ( empty( $alt ) ) {
			$alt = get_the_title( $post_id );
		}

		$limpiar_atributos = static function ( $attr ) {
			unset( $attr['srcset'], $attr['sizes'], $attr['style'] );
			return $attr;
		};

		add_filter( 'wp_calculate_image_srcset', '__return_false', 99 );
		add_filter( 'wp_get_attachment_image_attributes', $limpiar_atributos, 99 );

		$html = wp_get_attachment_image(
			$thumbnail_id,
			'full',
			false,
			array( 'alt' => wp_strip_all_tags( $alt ), 'class' => $class )
		);

		remove_filter( 'wp_calculate_image_srcset', '__return_false', 99 );
		remove_filter( 'wp_get_attachment_image_attributes', $limpiar_atributos, 99 );

		if ( ! $html ) {
			return false;
		}

		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped

		return true;
	}
}