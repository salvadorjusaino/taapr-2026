<?php
/**
 * Functions and definitions
 *
 * @link https://developer.wordpress.org/themes/basics/theme-functions/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

/**
 * Add ACF options page if available.
 */
if( function_exists('acf_add_options_page') ) {
	acf_add_options_page();
}

if ( ! function_exists( 'taapr_setup' ) ) {
	/**
	 * Sets up theme defaults and registers support for various WordPress features.
	 *
	 * Note that this function is hooked into the after_setup_theme hook, which
	 * runs before the init hook. The init hook is too late for some features, such
	 * as indicating support for post thumbnails.
	 *
	 * @since TAA | PR 1.0
	 * @since Twenty Twenty-One 2.8 Removed editor stylesheet for Internet Explorer.
	 *
	 * @return void
	 */
	function taapr_setup() {

		// Add default posts and comments RSS feed links to head.
		add_theme_support( 'automatic-feed-links' );

		/*
		 * Let WordPress manage the document title.
		 * This theme does not use a hard-coded <title> tag in the document head,
		 * WordPress will provide it for us.
		 */
		add_theme_support( 'title-tag' );

		/**
		 * Add post-formats support.
		 */
		add_theme_support(
			'post-formats',
			array(
				'link',
				'aside',
				'gallery',
				'image',
				'quote',
				'status',
				'video',
				'audio',
				'chat',
			)
		);

		/*
		 * Enable support for Post Thumbnails on posts and pages.
		 *
		 * @link https://developer.wordpress.org/themes/functionality/featured-images-post-thumbnails/
		 */
		add_theme_support( 'post-thumbnails' );
		set_post_thumbnail_size( 1568, 9999 );

		register_nav_menus(
			array(
				'primary' => esc_html__( 'Primary menu', 'taapr' ),
				'footer'  => esc_html__( 'Secondary menu', 'taapr' ),
			)
		);

		/*
		 * Switch default core markup for search form, comment form, and comments
		 * to output valid HTML5.
		 */
		add_theme_support(
			'html5',
			array(
				'comment-form',
				'comment-list',
				'gallery',
				'caption',
				'style',
				'script',
				'navigation-widgets',
			)
		);

		/*
		 * Add support for core custom logo.
		 *
		 * @link https://codex.wordpress.org/Theme_Logo
		 */
		$logo_width  = 300;
		$logo_height = 100;

		add_theme_support(
			'custom-logo',
			array(
				'height'               => $logo_height,
				'width'                => $logo_width,
				'flex-width'           => true,
				'flex-height'          => true,
				'unlink-homepage-logo' => true,
			)
		);

		// Add theme support for selective refresh for widgets.
		// add_theme_support( 'customize-selective-refresh-widgets' );

		// Add support for Block Styles.
		// add_theme_support( 'wp-block-styles' );

		// Add support for full and wide align images.
		add_theme_support( 'align-wide' );

		// Add support for editor styles.
		add_theme_support( 'editor-styles' );
		$background_color = get_theme_mod( 'background_color', 'D1E4DD' );
		/*if ( 127 > taapr_Custom_Colors::get_relative_luminance_from_hex( $background_color ) ) {
			add_theme_support( 'dark-editor-style' );
		}*/

		// Enqueue editor styles.
		add_editor_style( './assets/css/style-editor.css' );

		// Add custom editor font sizes.
		add_theme_support(
			'editor-font-sizes',
			array(
				/*array(
					'name'      => esc_html__( 'Extra small', 'taapr' ),
					'shortName' => esc_html_x( 'XS', 'Font size', 'taapr' ),
					'size'      => 16,
					'slug'      => 'extra-small',
				),
				array(
					'name'      => esc_html__( 'Small', 'taapr' ),
					'shortName' => esc_html_x( 'S', 'Font size', 'taapr' ),
					'size'      => 20,
					'slug'      => 'small',
				),
				array(
					'name'      => esc_html__( 'Normal', 'taapr' ),
					'shortName' => esc_html_x( 'M', 'Font size', 'taapr' ),
					'size'      => 60,
					'slug'      => 'normal',
				),
				array(
					'name'      => esc_html__( 'Large', 'taapr' ),
					'shortName' => esc_html_x( 'L', 'Font size', 'taapr' ),
					'size'      => 75,
					'slug'      => 'large',
				),
				array(
					'name'      => esc_html__( 'Extra large', 'taapr' ),
					'shortName' => esc_html_x( 'XL', 'Font size', 'taapr' ),
					'size'      => 40,
					'slug'      => 'extra-large',
				),
				array(
					'name'      => esc_html__( 'Huge', 'taapr' ),
					'shortName' => esc_html_x( 'XXL', 'Font size', 'taapr' ),
					'size'      => 96,
					'slug'      => 'huge',
				),
				array(
					'name'      => esc_html__( 'Gigantic', 'taapr' ),
					'shortName' => esc_html_x( 'XXXL', 'Font size', 'taapr' ),
					'size'      => 144,
					'slug'      => 'gigantic',
				),*/
			)
		);

		// Custom background color.
		/*add_theme_support(
			'custom-background',
			array(
				'default-color' => 'd1e4dd',
			)
		);*/

		// Editor color palette.
		$black     = '#373737';
		$dark_gray = '#28303D';
		$gray      = '#39414D';
		$green     = '#D1E4DD';
		$blue      = '#D1DFE4';
		$purple    = '#D1D1E4';
		$red       = '#E4D1D1';
		$orange    = '#E4DAD1';
		$yellow    = '#EEEADD';
		$white     = '#FFFFFF';

		add_theme_support(
			'editor-color-palette',
			array(
				array(
					'name'  => esc_html__( 'Black', 'taapr' ),
					'slug'  => 'black',
					'color' => $black,
				),
				/*array(
					'name'  => esc_html__( 'Dark gray', 'taapr' ),
					'slug'  => 'dark-gray',
					'color' => $dark_gray,
				),
				array(
					'name'  => esc_html__( 'Gray', 'taapr' ),
					'slug'  => 'gray',
					'color' => $gray,
				),
				array(
					'name'  => esc_html__( 'Green', 'taapr' ),
					'slug'  => 'green',
					'color' => $green,
				),
				array(
					'name'  => esc_html__( 'Blue', 'taapr' ),
					'slug'  => 'blue',
					'color' => $blue,
				),
				array(
					'name'  => esc_html__( 'Purple', 'taapr' ),
					'slug'  => 'purple',
					'color' => $purple,
				),
				array(
					'name'  => esc_html__( 'Red', 'taapr' ),
					'slug'  => 'red',
					'color' => $red,
				),
				array(
					'name'  => esc_html__( 'Orange', 'taapr' ),
					'slug'  => 'orange',
					'color' => $orange,
				),
				array(
					'name'  => esc_html__( 'Yellow', 'taapr' ),
					'slug'  => 'yellow',
					'color' => $yellow,
				),*/
				array(
					'name'  => esc_html__( 'White', 'taapr' ),
					'slug'  => 'white',
					'color' => $white,
				),
			)
		);

		add_theme_support(
			'editor-gradient-presets',
			array(
				array(
					'name'     => esc_html__( 'Purple to yellow', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $purple . ' 0%, ' . $yellow . ' 100%)',
					'slug'     => 'purple-to-yellow',
				),
				array(
					'name'     => esc_html__( 'Yellow to purple', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $yellow . ' 0%, ' . $purple . ' 100%)',
					'slug'     => 'yellow-to-purple',
				),
				array(
					'name'     => esc_html__( 'Green to yellow', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $green . ' 0%, ' . $yellow . ' 100%)',
					'slug'     => 'green-to-yellow',
				),
				array(
					'name'     => esc_html__( 'Yellow to green', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $yellow . ' 0%, ' . $green . ' 100%)',
					'slug'     => 'yellow-to-green',
				),
				array(
					'name'     => esc_html__( 'Red to yellow', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $red . ' 0%, ' . $yellow . ' 100%)',
					'slug'     => 'red-to-yellow',
				),
				array(
					'name'     => esc_html__( 'Yellow to red', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $yellow . ' 0%, ' . $red . ' 100%)',
					'slug'     => 'yellow-to-red',
				),
				array(
					'name'     => esc_html__( 'Purple to red', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $purple . ' 0%, ' . $red . ' 100%)',
					'slug'     => 'purple-to-red',
				),
				array(
					'name'     => esc_html__( 'Red to purple', 'taapr' ),
					'gradient' => 'linear-gradient(160deg, ' . $red . ' 0%, ' . $purple . ' 100%)',
					'slug'     => 'red-to-purple',
				),
			)
		);

		/*
		* Adds starter content to highlight the theme on fresh sites.
		* This is done conditionally to avoid loading the starter content on every
		* page load, as it is a one-off operation only needed once in the customizer.
		*/
		if ( is_customize_preview() ) {
			require get_template_directory() . '/inc/starter-content.php';
			add_theme_support( 'starter-content', taapr_get_starter_content() );
		}

		// Add support for responsive embedded content.
		add_theme_support( 'responsive-embeds' );

		// Add support for custom line height controls.
		add_theme_support( 'custom-line-height' );

		// Add support for link color control.
		add_theme_support( 'link-color' );

		// Add support for experimental cover block spacing.
		add_theme_support( 'custom-spacing' );

		// Add support for custom units.
		// This was removed in WordPress 5.6 but is still required to properly support WP 5.5.
		add_theme_support( 'custom-units' );

		// Remove feed icon link from legacy RSS widget.
		add_filter( 'rss_widget_feed_link', '__return_empty_string' );
	}
}
add_action( 'after_setup_theme', 'taapr_setup' );

/**
 * Registers navigation menus.
 */
function register_menus() {
	register_nav_menus(
		array(
			'primary' 	=> __( 'Primary', 'taapr' ),
			'stories' 	=> __( 'Stories', 'taapr' ),
			'footer' 	=> __( 'Footer', 'taapr' ),
			'contact' 	=> __( 'Contact', 'taapr' )
		)
	);
}
add_action( 'init', 'register_menus' );


/**
 * Registers widget area.
 *
 * @since TAA | PR 1.0
 *
 * @link https://developer.wordpress.org/themes/functionality/sidebars/#registering-a-sidebar
 *
 * @return void
 */
function taapr_widgets_init() {

	register_sidebar(
		array(
			'name'          => esc_html__( 'Footer', 'taapr' ),
			'id'            => 'sidebar-1',
			'description'   => esc_html__( 'Add widgets here to appear in your footer.', 'taapr' ),
			'before_widget' => '<section id="%1$s" class="widget %2$s">',
			'after_widget'  => '</section>',
			'before_title'  => '<h2 class="widget-title">',
			'after_title'   => '</h2>',
		)
	);
}
add_action( 'widgets_init', 'taapr_widgets_init' );

/**
 * Sets the content width in pixels, based on the theme's design and stylesheet.
 *
 * Priority 0 to make it available to lower priority callbacks.
 *
 * @since TAA | PR 1.0
 *
 * @global int $content_width Content width.
 *
 * @return void
 */
function taapr_content_width() {
	/**
	 * Filters Twenty Twenty-One content width of the theme.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @param int $content_width Content width in pixels.
	 */
	$GLOBALS['content_width'] = apply_filters( 'taapr_content_width', 750 );
}
add_action( 'after_setup_theme', 'taapr_content_width', 0 );


/**
 * Enqueues scripts and styles.
 *
 * @since TAA | PR 1.0
 * @since Twenty Twenty-One 2.8 Removed Internet Explorer support.
 *
 * @return void
 */
function taapr_scripts() {
	
	// The standard stylesheet.
	wp_enqueue_style( 'typekit', 		get_template_directory_uri() . '/assets/css/ndp4yek.css', array(), wp_get_theme()->get( 'Version' ) );
	wp_enqueue_style( 'taapr-style', 	get_template_directory_uri() . '/style.css', array(), wp_get_theme()->get( 'Version' ) );
	wp_enqueue_style( 'swiper', 		get_template_directory_uri() . '/assets/css/swiper-bundle.min.css', array(), '14.3.0', false);
	wp_enqueue_style( 'taapr-theme', 	get_template_directory_uri() . '/theme.css', array(), wp_get_theme()->get( 'Version' ).time() );
	wp_enqueue_style( 'loader-theme', 	get_template_directory_uri() . '/assets/css/loader.css', array(), wp_get_theme()->get( 'Version' ) );
	wp_enqueue_style( 'taapr-home', 	get_template_directory_uri() . '/assets/css/home.css', array(), wp_get_theme()->get( 'Version' ) );

	if ( is_archive() ) {
		wp_enqueue_style( 'taapr-archive', 	get_template_directory_uri() . '/assets/css/archive.css', array(), wp_get_theme()->get( 'Version' ) );
	}

	if ( is_404() ) {
		wp_enqueue_style( 'taapr-404', 	get_template_directory_uri() . '/assets/css/404.css', array(), wp_get_theme()->get( 'Version' ));
		wp_enqueue_style( 'taapr-minigame', 	get_template_directory_uri() . '/assets/css/minigame.css', array(), wp_get_theme()->get( 'Version' ) );
	}

	wp_enqueue_style( 'taapr-patterns', 	get_template_directory_uri() . '/assets/css/patterns.css', array(), wp_get_theme()->get( 'Version' ) );

    wp_enqueue_script( 'gsap', get_template_directory_uri() . '/assets/js/main.gsap.js', array(), '3.15', array( 'in_footer' => true ) );

	if ( is_404() ) {
		wp_enqueue_script( 'draggable', get_template_directory_uri() . '/assets/js/Draggable.min.js', array(), '3.15.1', array( 'in_footer' => true ) );
		wp_enqueue_script( 'inertia', get_template_directory_uri() . '/assets/js/InertiaPlugin.min.js', array(), '3.15.1', array( 'in_footer' => true ) );
		wp_enqueue_script( 'physics2d', get_template_directory_uri() . '/assets/js/Physics2DPlugin.min.js', array(), '3.15.0', array( 'in_footer' => true ) );
	}

	// Swiper carousel library.
    wp_enqueue_script( 'swiper', 'https://cdn.jsdelivr.net/npm/swiper@14.3.0/swiper-bundle.min.js',  array(), '14.3.0', array( 'in_footer' => true ) );

	// Lenis/snap smooth scrolling library.
	wp_enqueue_script( 'lenis', 'https://cdn.jsdelivr.net/npm/lenis@1.3.26/dist/lenis.min.js', array(), '1.3.26', array( 'in_footer' => true ) );
	wp_enqueue_script( 'lenis-snap', 'https://cdn.jsdelivr.net/npm/lenis@1.3.26/dist/lenis-snap.min.js', array(), '1.3.26', array( 'in_footer' => true ) );

	// App script.
	// wp_enqueue_script( 'app', get_template_directory_uri() . '/assets/js/app.js', array('gsap', 'lenis'), array(), '3.15', array( 'in_footer' => true ) );
	wp_enqueue_script( 'index', get_template_directory_uri() . '/assets/js/index.js', array('gsap', 'lenis'), wp_get_theme()->get( 'Version' ) . time(), array( 'in_footer' => true ) );

	if ( is_404() ) {
		wp_enqueue_script( '404-error', get_template_directory_uri() . '/assets/js/404-error-minigame.js', array(), '3.15', array( 'in_footer' => true ) );
	}
}

add_action( 'wp_enqueue_scripts', 'taapr_scripts' );

/**
 * Enqueues block editor script.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function taapr_block_editor_script() {

	wp_enqueue_script( 'taapr-editor', get_theme_file_uri( '/assets/js/editor.js' ), array( 'wp-blocks', 'wp-dom' ), wp_get_theme()->get( 'Version' ), array( 'in_footer' => true ) );
}

add_action( 'enqueue_block_editor_assets', 'taapr_block_editor_script' );


/**
 * Enqueues non-latin language styles.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function taapr_non_latin_languages() {
	$custom_css = taapr_get_non_latin_css( 'front-end' );

	if ( $custom_css ) {
		wp_add_inline_style( 'twenty-twenty-one-style', $custom_css );
	}
}
add_action( 'wp_enqueue_scripts', 'taapr_non_latin_languages' );

// SVG Icons class.
require get_template_directory() . '/classes/taapr-svg-icons.php';

// Custom blocks editor.
require get_template_directory() . '/classes/taapr-custom-colors.php';

// Custom color classes.
require get_template_directory() . '/inc/class-custom-colors.php';
new Custom_CSS_Editor();

// Custom color classes.
//require get_template_directory() . '/classes/class-twenty-twenty-one-custom-colors.php';
// new taapr_Custom_Colors();

require get_template_directory() . '/inc/allowed-blocks.php';

// Enhance the theme by hooking into WordPress.
require get_template_directory() . '/inc/template-functions.php';

// Menu functions and filters.
require get_template_directory() . '/inc/menu-functions.php';

// Custom template tags for the theme.
require get_template_directory() . '/inc/template-tags.php';

// Customizer additions.
// require get_template_directory() . '/classes/class-twenty-twenty-one-customize.php';
// new taapr_Customize();

// Block Patterns.
require get_template_directory() . '/inc/block-patterns.php';


// Block Styles.
// require get_template_directory() . '/inc/block-styles.php';

// Dark Mode.
// require_once get_template_directory() . '/classes/class-twenty-twenty-one-dark-mode.php';
// new taapr_Dark_Mode();


/**
 * Calculates classes for the main <html> element.
 *
 * @since TAA | PR 1.0
 *
 * @return void
 */
function taapr_the_html_classes() {
	/**
	 * Filters the classes for the main <html> element.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @param string $classes The list of classes. Default empty string.
	 */
	$classes = apply_filters( 'taapr_html_classes', '' );
	if ( ! $classes ) {
		// return;
	}

	echo 'class="' . esc_attr( $classes ) . '"';
}

/* Set Featured posts on front page */
function frontpage_posts ( $query ) {

    if ( ! is_admin() && $query->is_main_query() && $query->is_home() ) {

		// $query->set( 'category_name', 'work' );
		$query->set( 'meta_key', 'is_featured' );
		$query->set( 'meta_value', 'yes' );

    }
}

add_action( 'pre_get_posts', 'frontpage_posts' );


/**
 * Hide Widgets and Fonts from Appearance (menu and theme buttons).
 */
function summit_hide_appearance_items() {
	remove_submenu_page( 'themes.php', 'widgets.php' );
	remove_submenu_page( 'themes.php', 'font-library.php' );
}
add_action( 'admin_menu', 'summit_hide_appearance_items', 999 );

/**
 * Hide the Widgets panel in the Customizer.
 */
function summit_hide_customizer_widgets( $active, $panel ) {
	return 'widgets' === $panel->id ? false : $active;
}
add_filter( 'customize_panel_active', 'summit_hide_customizer_widgets', 10, 2 );

/**
 * Remove the Colors section from the Customizer.
 */
function summit_remove_customizer_colors( $wp_customize ) {
	$wp_customize->remove_section( 'colors' );
}
add_action( 'customize_register', 'summit_remove_customizer_colors', 999 );




$summit_blocks = array( 
	'reveal-heading-text',
	'snap-panels',
	'snap-image-text',
	'tabs',
	'industries',
	'expertise-list',
	'selected-work',
	'project-feature',
	'project-gallery',
	'project-intro',
	'image-pair',
	'full-image',
	'project-collage',
	'framed-image',
	'image-duo',
	'offset-pair',
	'image-spread',
	'project-article',
	'case-study-hero'
);

foreach ( $summit_blocks as $block ) {

	$dir = get_template_directory() . '/blocks/' . $block;

	if ( file_exists( $dir . '/editor.assets.php' ) ) {
		require_once $dir . '/editor.assets.php';
	}
}

add_action( 'init', function () use ( $summit_blocks ) {
	foreach ( $summit_blocks as $block ) {
		register_block_type( get_template_directory() . '/blocks/' . $block );
	}
}, 4 );
