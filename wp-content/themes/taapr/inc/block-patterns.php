<?php
/**
 * Block Patterns
 *
 * @link https://developer.wordpress.org/reference/functions/register_block_pattern/
 * @link https://developer.wordpress.org/reference/functions/register_block_pattern_category/
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */


// 1. Desactiva los patrones del nÃƒÂºcleo y el directorio remoto de patrones
add_action( 'after_setup_theme', function () {
    remove_theme_support( 'core-block-patterns' );
} );

add_filter( 'should_load_remote_block_patterns', '__return_false' );

// 2. Quita categorÃƒÂ­as y patrones registrados por el tema o plugins
add_action( 'init', function () {
    // CategorÃƒÂ­as (About, Banners, Call to action, Footers, Gallery, Headers, Posts, Text)
    $categorias = array( 'about', 'banner', 'call-to-action', 'footer', 'gallery', 'header', 'posts', 'text' );
    foreach ( $categorias as $categoria ) {
        if ( WP_Block_Pattern_Categories_Registry::get_instance()->is_registered( $categoria ) ) {
            unregister_block_pattern_category( $categoria );
        }
    }

    // Patrones (esto elimina tambiÃƒÂ©n "Uncategorized", que solo existe si hay patrones sin categorÃƒÂ­a)
    /*$registry = WP_Block_Patterns_Registry::get_instance();
    foreach ( $registry->get_all_registered() as $patron ) {
        unregister_block_pattern( $patron['name'] );
    }*/
}, 9999 );


if ( function_exists( 'register_block_pattern_category' ) ) {
	/**
	 * Registers Block Pattern Category.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @return void
	 */
	function taapr_register_block_pattern_category() {

		register_block_type( get_theme_file_path( 'blocks/case-study-hero' ) );
		register_block_type( get_theme_file_path( 'blocks/full-image' ) );
		register_block_type( get_theme_file_path( 'blocks/image-pair' ) );
		register_block_type( get_theme_file_path( 'blocks/project-intro' ) );
		register_block_type( get_theme_file_path( 'blocks/profile-split' ) );
		register_block_type( get_theme_file_path( 'blocks/project-gallery' ) );
		register_block_type( get_theme_file_path( 'blocks/project-collage' ) );
		register_block_type( get_theme_file_path( 'blocks/project-article' ) );
		register_block_type( get_theme_file_path( 'blocks/offset-pair' ) );
		register_block_type( get_theme_file_path( 'blocks/framed-image' ) );
		register_block_type( get_theme_file_path( 'blocks/image-duo' ) );
		register_block_type( get_theme_file_path( 'blocks/image-spread' ) );
		register_block_type( get_theme_file_path( 'blocks/cta-links' ) );

		// register_block_type( get_theme_file_path( 'blocks/cover-video' ) );
		register_block_type( get_theme_file_path( 'blocks/tabs' ) );
		register_block_type( get_theme_file_path( 'blocks/sticky-steps' ) );
	
		$dir = get_stylesheet_directory();
		$uri = get_stylesheet_directory_uri();

		if( is_admin() ) {

			// Assets compartidos por ambos bloques.
			wp_register_script(
				'industries-block-editor',
				$uri . '/blocks/industries/editor.js',
				array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data' ),
				time(),
				true
			);

			wp_register_style(
				'industries-block',
				$uri . '/blocks/industries/style.css',
				array(),
				time(),
				'all'
			);

		}

		register_block_type(
			get_theme_file_path( '/blocks/industries' ),
			array( 'render_callback' => 'theme_render_industries' )
		);

		register_block_type(
			get_theme_file_path( '/blocks/industries-row' ),
			array( 'render_callback' => 'theme_render_industries_row' )
		);

		register_block_type( get_theme_file_path( 'blocks/reveal-blur' ) );
		register_block_type( get_theme_file_path( 'blocks/reveal' ) );

		register_block_pattern_category(
			'taapr',
			array( 'label' => esc_html__( 'TAA | PR', 'taapr' ) )
		);
	}

	add_action( 'init', 'taapr_register_block_pattern_category' );
}

if ( function_exists( 'register_block_pattern' ) ) {
	/**
	 * Registers Block Patterns.
	 *
	 * @since TAA | PR 1.0
	 *
	 * @return void
	 */
	function taapr_register_block_pattern() {

		$dir = get_stylesheet_directory();
		$uri = get_stylesheet_directory_uri();

		$poster = esc_url( get_theme_file_uri( 'assets/images/taste-poster.jpg' ) );
		$video = esc_url( get_theme_file_uri( 'assets/images/taste.mp4' ) );

		/*
		* Case Study Hero block pattern
		*/
		register_block_pattern(
			'taapr/case-study-hero',
			array(
				'title'       => esc_html__( 'Case Study Hero', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Case study opening: a full-width image with a small credit line, a centered serif title, a tag pill and an uppercase excerpt.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/case-study-hero /-->',
			)
		);

		/*
		* Full-Width Image block pattern
		*/
		register_block_pattern(
			'taapr/full-image',
			array(
				'title'       => esc_html__( 'Full-Width Image', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'A full-width image, cropped to cover its frame, with an optional caption or credit line below.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/full-image /-->',
			)
		);

		/*
		* Full-Width Image block pattern
		*/
		register_block_pattern(
			'taapr/image-pair',
			array(
				'title'       => esc_html__( 'Image Pair', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Two portrait images side by side, each with its own caption or credit line below.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/image-pair /-->',
			)
		);

		/*
		* Project Intro block pattern
		*/
		register_block_pattern(
			'taapr/project-intro',
			array(
				'title'       => esc_html__( 'Project Intro', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Centered project introduction: a serif title, a short list of uppercase tags and a descriptive paragraph on a soft background.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/project-intro /-->',
			)
		);

		/*
		* Profile Split block pattern
		*/
		register_block_pattern(
			'taapr/profile-split',
			array(
				'title'       => esc_html__( 'Profile Split', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Split layout: a tall portrait photo with caption on the left, and a centered title, tags and description on the right.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/profile-split /-->',
			)
		);

		/*
		* Project Gallery block pattern
		*/
		register_block_pattern(
			'taapr/project-gallery',
			array(
				'title'       => esc_html__( 'Project Gallery', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Left-aligned title, tags and description followed by a horizontally scrolling row of landscape and portrait images, each with a caption.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/project-gallery /-->',
			)
		);


		/*
		* Project Collage block pattern
		*/
		register_block_pattern(
			'taapr/project-collage',
			array(
				'title'       => esc_html__( 'Project Collage', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Title, tags and description with three staggered images (wide, tall, wide), each with a caption. Scattered on desktop, stacked on tablet and mobile.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/project-collage /-->',
			)
		);

		/*
		* Project Article block pattern
		*/
		register_block_pattern(
			'taapr/project-article',
			array(
				'title'       => esc_html__( 'Project Article', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Two-column article: an optional subheading with an image and caption on the left, and free-form text (paragraphs, headings, lists and images) on the right. One column on mobile.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/project-article /-->',
			)
		);

		/*
		* Offset Pair block pattern
		*/
		register_block_pattern(
			'taapr/offset-pair',
			array(
				'title'       => esc_html__( 'Offset Pair', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Two portrait images side by side at different sizes and heights, each with its own caption. A switch swaps the order of the images.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/offset-pair /-->',
			)
		);

		/*
		* Framed Image block pattern
		*/
		register_block_pattern(
			'taapr/framed-image',
			array(
				'title'       => esc_html__( 'Framed Image', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'A wide 3:2 image with generous margins on a soft background and a short caption or credit line below it.', 'Block pattern description','taapr' ),
				'content'     => '<!-- wp:taapr/framed-image /-->',
			)
		);

		/*
		* Image Duo block pattern
		*/
		register_block_pattern(
			'taapr/image-duo',
			array(
				'title'       => esc_html__( 'Image Duo', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Two equal portrait images side by side with wide margins, each with its own caption or credit line below. One column on mobile.', 'Block pattern description','taapr' ),
				'content'     => '<!-- wp:taapr/image-duo /-->',
			)
		);

		/*
		* Image Spread block pattern
		*/
		register_block_pattern(
			'taapr/image-spread',
			array(
				'title'       => esc_html__( 'Image Spread', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Two tall portrait images side by side with narrow margins, each with its own caption or credit line below. One column on mobile.', 'Block pattern description','taapr' ),
				'content'     => '<!-- wp:taapr/image-spread /-->',
			)
		);


		/*
		* CTA with Links pattern
		*/
		register_block_pattern(
			'taapr/cta-links',
			array(
				'title'       => esc_html__( 'CTA with Links', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'imagen', 'caption', 'cover' ),
				'description' => esc_html_x( 'Centered call to action: a large serif title, a short description and a row of text links with arrows, over a soft background that fades into a cool blue-gray at the bottom.', 'Block pattern description','taapr' ),
				'content'     => '<!-- wp:taapr/cta-links /-->',
			)
		);


		/*
		* Cover Video block pattern
		*/
		/*
		register_block_pattern(
			'taapr/cover-video',
			array(
				'title'       => esc_html__( 'Cover video TAAPR', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'cover', 'video', 'hero' ),
				'description' => esc_html_x( 'Cover con video de Medios o de Bunny.', 'Block pattern description', 'taapr' ),
				'content'     => '  <!-- wp:taapr/cover-video -->
									<!-- wp:heading {"textAlign":"center"} -->
									<h2 class="wp-block-heading has-text-align-center">Escribe aquÃƒÂ­ tu tÃƒÂ­tulo</h2>
									<!-- /wp:heading -->
									<!-- /wp:taapr/cover-video -->',
			)
		);
		*/

		/*
		* Tabs block pattern
		*/
		register_block_pattern(
			'taapr/tabs',
			array(
				'title'       => esc_html__( 'Tabs TAAPR', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'tabs', 'pertañas' ),
				'description' => esc_html_x( 'Tabs with an elastic indicator and text that appears line by line.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:group {"className":"wp-block-group-tabs","layout":{"type":"constrained"}} -->
								<div class="wp-block-group wp-block-group-tabs"><!-- wp:taapr/tabs {"label":"","tabs":[{"title":"","text":""},{"title":"","text":""}]} /-->
								<!-- wp:image {"id":45,"className":"size-large"} -->
								<figure class="wp-block-image size-large"><img src="' . esc_url( get_template_directory_uri() ) . '/blocks/tabs/pattern.jpg" alt="Tabs TAAPR" class=""/></figure>
								<!-- /wp:image --></div>
								<!-- /wp:group -->',
			)
		);

		/*
		* Sticky Steps block pattern
		*/
		register_block_pattern(
			'taapr/sticky-steps',
			array(
				'title'       => esc_html__( 'Sticky Steps TAAPR', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'steps', 'sticky', 'pertañas' ),
				'description' => esc_html_x( 'Sticky steps with an elastic indicator and text that appears line by line.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:group {"className":"wp-block-group-sticky-steps","layout":{"type":"constrained"}} -->
									<div class="wp-block-group wp-block-group-sticky-steps"><!-- wp:taapr/sticky-steps {"label":"","steps":[{"title":"","text":""},{"title":"","text":""}]} /-->
									<!-- wp:image {"id":45,"className":"size-large"} -->
									<figure class="wp-block-image size-large"><img src="' . esc_url( get_template_directory_uri() ) . '/blocks/sticky-steps/pattern.jpg" alt="Sticky Steps TAAPR" class="wp-image-45"/></figure>
									<!-- /wp:image --></div>
									<!-- /wp:group -->',
			)
		);

		/*
		* Industries block pattern
		*/
		register_block_pattern(
			'taapr/industries',
			array(
				'title'       => 'Industries (list with image)',
				'description' => 'Subtitle, title, and rows with a linkable title and an image.',
				'categories'  => array( 'taapr' ),
				'content'     => '<!-- wp:group {"metadata":{"categories":["taapr"],"patternName":"taapr/industries","name":"Industries (list with image)"},"className":"","layout":{"type":"constrained"}} -->
									<div class="wp-block-group wp-block-group-industries"><!-- wp:custom/industries {"subtitle":"Industries","title":"A look at the industries we know best","className":""} -->
									<!-- wp:custom/industries-row /-->
									<!-- /wp:custom/industries -->
									<!-- wp:image {"id":45,"className":"size-large"} -->
									<figure class="wp-block-image size-large"><img src="' . esc_url( get_template_directory_uri() ) . '/blocks/industries/pattern.jpg" alt="Industries TAAPR" class="wp-image-45"/></figure>
									<!-- /wp:image --></div>
									<!-- /wp:group -->',
			)
		);

		/*
		* Reveal Blur block pattern
		*/
		register_block_pattern(
			'taapr/reveal-blur',
			array(
				'title'       => esc_html__( 'Reveal', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'reveal', 'blur', 'hero' ),
				'description' => esc_html_x( 'Full-screen reveal image with blurred background.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/reveal-blur {"imageId":56,"imageUrl":"' . esc_url( get_template_directory_uri() ) . '/blocks/reveal-blur/pattern.jpg","className":"wp-block-taapr-reveal-blur reveal"} -->
								<!-- wp:heading {"level":3,"style":{"typography":{"textAlign":"center"},"elements":{"link":{"color":{"text":"var:preset|color|white"}}}},"textColor":"white","fontSize":"large"} -->
								<h3 class="wp-block-heading has-text-align-center has-white-color">Lorem ipsum dolor sit amet</h3>
								<!-- /wp:heading -->
								<!-- wp:paragraph {"className":"reveal__text","style":{"typography":{"textAlign":"center"}}} -->
								<p class="has-text-align-center reveal__text">Escribe aqui tu texto</p>
								<!-- /wp:paragraph -->
								<!-- /wp:taapr/reveal-blur -->'
			)
		);


		/*
		* Reveal block pattern
		*/
		/*register_block_pattern(
			'taapr/reveal',
			array(
				'title'       => esc_html__( 'Reveal', 'taapr' ),
				'categories'  => array( 'taapr' ),
				'keywords'    => array( 'reveal', 'blur', 'hero' ),
				'description' => esc_html_x( 'Full-screen reveal.', 'Block pattern description', 'taapr' ),
				'content'     => '<!-- wp:taapr/reveal {"metadata":{"categories":["taapr"],"patternName":"taapr/reveal","name":"Reveal TAAPR"},"className":"wp-block-taapr-reveal reveal"} -->
								<!-- wp:heading {"style":{"typography":{"textAlign":"center"},"elements":{"link":{"color":{"text":"var:preset|color|black"}}}},"textColor":"black","fontSize":"large"} -->
<h2 class="wp-block-heading has-text-align-center has-black-color has-text-color has-link-color has-large-font-size">Lorem ipsum dolor</h2>
<!-- /wp:heading -->
								<!-- wp:paragraph {"className":"reveal__text","style":{"typography":{"textAlign":"center"}}} -->
								<p class="has-text-align-center reveal__text">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
								<!-- /wp:paragraph -->
								<!-- /wp:taapr/reveal -->',
			)
		);*/

	}

	add_action( 'init', 'taapr_register_block_pattern' );
}



/**
 * Contenedor.
 */
function theme_render_industries( $attributes, $content, $block) {
	$subtitle = isset( $attributes['subtitle'] ) ? $attributes['subtitle'] : '';
	$title    = isset( $attributes['title'] ) ? $attributes['title'] : '';

	ob_start();

	?>
	<div class="industries">
		<div class="industries__head">
			<?php if ( '' !== $subtitle ) : ?>
				<p class="industries__eyebrow"><?php echo wp_kses_post( $subtitle ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $title ) : ?>
				<h2 class="industries__lead"><?php echo wp_kses_post( $title ); ?></h2>
			<?php endif; ?>
		</div>
		<div class="industries__rows" data-follower-wrap="">
			<div data-marquee-play="false" data-marquee-duplicate="2" data-marquee-scroll-direction-target="left" data-marquee-direction="left" data-marquee-status="normal" data-marquee-speed="30" data-marquee-scroll-speed="30" data-marquee-pause-on-hover="true" class="marquee-advanced">
				<div data-marquee-scroll-target="" class="marquee-advanced__scroll">
					<div data-marquee-collection-target="" class="marquee-advanced__collection" data-follower-collection="">
						<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput ?>
					</div>
				</div>
			</div>
			
			<div data-follower-cursor="" class="preview-follower">
				<div data-follower-cursor-inner="" class="preview-follower__inner"></div>
			</div>
		</div>
	</div>
	<?php
	return ob_get_clean();
}

/**
 * Fila: tÃƒÂ­tulo (enlace opcional) + imagen.
 */
function theme_render_industries_row( $attributes ) {
	$label = isset( $attributes['label'] ) ? $attributes['label'] : '';
	if ( '' === trim( wp_strip_all_tags( $label ) ) ) {
		return '';
	}

	$url      = ! empty( $attributes['url'] ) ? esc_url( $attributes['url'] ) : '';
	$new_tab  = ! empty( $attributes['opensInNewTab'] );
	$image_id = ! empty( $attributes['imageId'] ) ? (int) $attributes['imageId'] : 0;
	$alt      = isset( $attributes['imageAlt'] ) ? $attributes['imageAlt'] : '';

	// TÃƒÂ­tulo.
	if ( $url ) {
		$rel   = $new_tab ? ' target="_blank" rel="noopener noreferrer"' : '';
		$title = '<a class="industries__link" href="' . $url . '"' . $rel . '>' . wp_kses_post( $label ) . '</a>';
	} else {
		$title = '<span class="industries__link">' . wp_kses_post( $label ) . '</span>';
	}

	// Imagen.
	$image = '';
	if ( $image_id ) {
		$image = wp_get_attachment_image(
			$image_id,
			'large',
			false,
			array(
				'class'   => 'industries__img preview-item__visual-img',
				'alt'     => $alt,
				'loading' => 'lazy',
			)
		);
	} elseif ( ! empty( $attributes['imageUrl'] ) ) {
		$image = '<img class="industries__img" src="' . esc_url( $attributes['imageUrl'] ) . '" alt="' . esc_attr( $alt ) . '" loading="lazy">';
	}

	$figure = $image ? '<figure class="industries__media preview-item__visual" data-follower-visual="">' . $image . '</figure>' : '';

	return '<div ' . get_block_wrapper_attributes( array( 'class' => 'industries__row', 'data-follower-item' => '' ) ) . '><div class="industries__content">' . $title . '</div>' . $figure . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
}