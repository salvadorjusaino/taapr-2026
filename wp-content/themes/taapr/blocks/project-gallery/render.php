<?php
/**
 * Front-end render for the "taapr/project-gallery" block.
 *
 * Project name (with an optional link), services and text, above a row of images or videos.
 * All of them share one height. Each one is "portrait" (tall) or "landscape" (wide), with a caption below.
 * initParallaxSlider() (theme main.js) makes the row an infinite drag slider, with parallax and custom cursor.
 * initBackgroundVideos() (theme main.js) plays the videos while they are on screen.
 * Without JavaScript the row scrolls sideways.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$allowed = array(
	'br'     => array(),
	'strong' => array(),
	'em'     => array(),
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
);

// Clean text, or an empty string if it has no words.
$clean = function ( $value, $tags ) {
	$value = trim( wp_kses( is_string( $value ) ? $value : '', $tags ) );
	return '' !== trim( wp_strip_all_tags( $value ) ) ? $value : '';
};

$title = $clean( $attributes['title'] ?? '', array( 'br' => array() ) );
$tags  = $clean( $attributes['tags'] ?? '', array( 'br' => array() ) );
$text  = $clean( $attributes['text'] ?? '', $allowed );

// Link of the title: a page of the site or any other address.
$link   = esc_url( trim( (string) ( $attributes['link'] ?? '' ) ) );
$target = ! empty( $attributes['newTab'] ) ? ' target="_blank" rel="noopener noreferrer"' : '';
if ( '' !== $title && '' !== $link ) {
	$title = '<a class="project-gallery__link" href="' . $link . '"' . $target . '>' . $title . '</a>';
}

$has_head = '' !== $title || '' !== $tags || '' !== $text;

// Items without image or video are left out.
$items = array_values(
	array_filter(
		(array) ( $attributes['items'] ?? array() ),
		function ( $item ) {
			return is_array( $item ) && ( ! empty( $item['id'] ) || ! empty( $item['url'] ) );
		}
	)
);

if ( ! $has_head && ! $items ) {
	return;
}

// A single image stays still.
$is_slider = count( $items ) > 1;

// Slider settings, within the ranges the JS accepts.
$amount       = $is_slider ? min( 10, max( 0, (float) ( $attributes['parallaxAmount'] ?? 5 ) ) ) : 0;
$lerp         = min( 1, max( 0.01, (float) ( $attributes['lerp'] ?? 0.14 ) ) );
$drag_lerp    = min( 1, max( 0.01, (float) ( $attributes['dragLerp'] ?? 0.5 ) ) );
$friction     = min( 0.99, max( 0, (float) ( $attributes['friction'] ?? 0.93 ) ) );
$entry        = ! empty( $attributes['entryAnimation'] ?? true );
$show_cursor  = ! empty( $attributes['showCursor'] ?? true );
$cursor_label = trim( wp_strip_all_tags( (string) ( $attributes['cursorLabel'] ?? '' ) ) );
if ( '' === $cursor_label ) {
	$cursor_label = 'Drag';
}

$cursor_arrow = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 19L21 12L14 5" stroke="currentColor" stroke-miterlimit="10" /><path d="M21 12H2" stroke="currentColor" stroke-miterlimit="10" /></svg>';
?>
<div class="project-gallery">
	<?php if ( $has_head ) : ?>
		<div class="project-gallery__head">
			<?php if ( '' !== $title ) : ?>
				<h2 class="project-gallery__title"><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput ?></h2>
			<?php endif; ?>
			<?php if ( '' !== $tags ) : ?>
				<p class="project-gallery__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<?php endif; ?>
			<?php if ( '' !== $text ) : ?>
				<p class="project-gallery__text"><?php echo $text; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<?php if ( $items ) : ?>
		<div class="project-gallery__slider"
			style="<?php echo esc_attr( '--project-gallery-bleed:' . ( $amount * 2 ) . '%;' ); ?>"
			<?php if ( $is_slider ) : ?>
				data-parallax
				data-parallax-amount="<?php echo esc_attr( $amount ); ?>"
				data-parallax-lerp="<?php echo esc_attr( $lerp ); ?>"
				data-parallax-drag-lerp="<?php echo esc_attr( $drag_lerp ); ?>"
				data-parallax-friction="<?php echo esc_attr( $friction ); ?>"
				data-parallax-entry="<?php echo $entry ? 'true' : 'false'; ?>"
				data-cursor-label="<?php echo esc_attr( $cursor_label ); ?>"
			<?php endif; ?>>
			<ul class="parallax_list project-gallery__list" data-parallax-list role="list">
				<?php foreach ( $items as $item ) : ?>
					<?php
					$id       = (int) ( $item['id'] ?? 0 );
					$is_video = 'video' === ( $item['type'] ?? '' );
					$format   = 'portrait' === ( $item['format'] ?? '' ) ? 'portrait' : 'landscape';
					$caption  = $clean( $item['caption'] ?? '', $allowed );

					$video = '';
					if ( $is_video ) {
						$video = $id ? (string) wp_get_attachment_url( $id ) : '';
						if ( '' === $video ) {
							$video = (string) ( $item['url'] ?? '' );
						}
					}

					// With a video, the image is its cover: seen while the video loads, or if it can't play.
					$image_id  = (int) ( $is_video ? ( $item['posterId'] ?? 0 ) : $id );
					$image_url = (string) ( $is_video ? ( $item['posterUrl'] ?? '' ) : ( $item['url'] ?? '' ) );
					$image_alt = $is_video ? '' : (string) ( $item['alt'] ?? '' );
					$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'parallax_image project-gallery__img', $image_alt ) : '';
					if ( ! $image && '' !== $image_url ) {
						$image = sprintf(
							'<img class="parallax_image project-gallery__img" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
							esc_url( $image_url ),
							esc_attr( $image_alt )
						);
					}

					$position = sprintf(
						'--project-gallery-pos:%1$s%% %2$s%%;',
						round( min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
						round( min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
					);
					?>
					<li class="parallax_item project-gallery__item project-gallery__item--<?php echo esc_attr( $format ); ?>">
						<div class="parallax_inner project-gallery__media" data-parallax-inner style="<?php echo esc_attr( $position ); ?>">
							<div class="parallax_visual" data-parallax-visual>
								<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
								<?php if ( '' !== $video ) : ?>
									<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
									<video class="parallax_image project-gallery__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
								<?php endif; ?>
							</div>
						</div>
						<?php if ( '' !== $caption ) : ?>
							<p class="project-gallery__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>

			<?php if ( $is_slider && $show_cursor ) : ?>
				<div class="parallax_cursor" data-parallax-cursor aria-hidden="true">
					<div class="parallax_cursor-label"><?php echo esc_html( $cursor_label ); ?></div>
					<div class="parallax_cursor-arrow" data-cursor-arrow="left">
						<div class="cursor_icon cc-left"><?php echo $cursor_arrow; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
					</div>
					<div class="parallax_cursor-arrow" data-cursor-arrow="right">
						<div class="cursor_icon"><?php echo $cursor_arrow; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
					</div>
				</div>
			<?php endif; ?>

			<?php if ( $is_slider ) : ?>
				<div class="parallax_a11y">
					<button type="button" data-parallax-prev aria-label="<?php esc_attr_e( 'Previous', 'taapr' ); ?>"></button>
					<button type="button" data-parallax-next aria-label="<?php esc_attr_e( 'Next', 'taapr' ); ?>"></button>
				</div>
			<?php endif; ?>
		</div>
	<?php endif; ?>
</div>
