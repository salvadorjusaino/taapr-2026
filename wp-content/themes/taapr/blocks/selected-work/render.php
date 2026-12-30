<?php
/**
 * Front-end render for the "taapr/selected-work" block.
 *
 * Label, title, a row of cards (image or video with a name) in three heights, and a link with arrow.
 * initParallaxSlider() (theme main.js) makes the row an infinite drag slider, with parallax and custom cursor.
 * initBackgroundVideos() (theme main.js) plays the videos while they are on screen.
 * Without JavaScript the row scrolls sideways.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

// Plain text: no tags, and no entities (esc_html() adds them back).
$plain = function ( $value ) {
	return trim( html_entity_decode( wp_strip_all_tags( (string) $value ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );
};

$eyebrow = $plain( $attributes['eyebrow'] ?? '' );
$heading = wp_kses(
	(string) ( $attributes['heading'] ?? '' ),
	array(
		'br' => array(),
		'em' => array(),
	)
);

$has_heading = '' !== $plain( $heading );
$button_text = $plain( $attributes['buttonText'] ?? '' );
$button_url  = trim( (string) ( $attributes['buttonUrl'] ?? '' ) );
$has_button  = '' !== $button_text && '' !== $button_url;

// Cards without image, video or name are left out.
$items     = array();
$has_names = false;
foreach ( (array) ( $attributes['items'] ?? array() ) as $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}
	$item['title'] = $plain( $item['title'] ?? '' );
	if ( '' !== $item['title'] || ! empty( $item['id'] ) || ! empty( $item['url'] ) ) {
		$items[]   = $item;
		$has_names = $has_names || '' !== $item['title'];
	}
}

if ( '' === $eyebrow && ! $has_heading && ! $items ) {
	return;
}

// Slider settings, within the ranges the JS accepts.
$amount       = min( 10, max( 0, (float) ( $attributes['parallaxAmount'] ?? 5 ) ) );
$lerp         = min( 1, max( 0.01, (float) ( $attributes['lerp'] ?? 0.14 ) ) );
$drag_lerp    = min( 1, max( 0.01, (float) ( $attributes['dragLerp'] ?? 0.5 ) ) );
$friction     = min( 0.99, max( 0, (float) ( $attributes['friction'] ?? 0.93 ) ) );
$entry        = ! empty( $attributes['entryAnimation'] ?? true );
$show_cursor  = ! empty( $attributes['showCursor'] ?? true );
$cursor_label = $plain( $attributes['cursorLabel'] ?? '' );
if ( '' === $cursor_label ) {
	$cursor_label = 'Drag';
}

// Heights, in the order of the design, for a card that has none saved.
$heights = array( 'tall', 'short', 'medium' );

$cursor_arrow = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 19L21 12L14 5" stroke="currentColor" stroke-miterlimit="10" /><path d="M21 12H2" stroke="currentColor" stroke-miterlimit="10" /></svg>';
?>
<div class="selected-work">
	<?php if ( '' !== $eyebrow || $has_heading ) : ?>
		<div class="selected-work__head">
			<?php if ( '' !== $eyebrow ) : ?>
				<p class="selected-work__eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
			<?php endif; ?>
			<?php if ( $has_heading ) : ?>
				<h2 class="selected-work__heading"><?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput ?></h2>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<?php if ( $items ) : ?>
		<div class="selected-work__slider"
			style="<?php echo esc_attr( '--selected-work-bleed:' . ( $amount * 2 ) . '%;' ); ?>"
			data-parallax
			data-parallax-amount="<?php echo esc_attr( $amount ); ?>"
			data-parallax-lerp="<?php echo esc_attr( $lerp ); ?>"
			data-parallax-drag-lerp="<?php echo esc_attr( $drag_lerp ); ?>"
			data-parallax-friction="<?php echo esc_attr( $friction ); ?>"
			data-parallax-entry="<?php echo $entry ? 'true' : 'false'; ?>"
			data-cursor-label="<?php echo esc_attr( $cursor_label ); ?>">
			<ul class="parallax_list selected-work__list" data-parallax-list role="list">
				<?php foreach ( $items as $index => $item ) : ?>
					<?php
					$id       = (int) ( $item['id'] ?? 0 );
					$title    = $item['title'];
					$link     = trim( (string) ( $item['link'] ?? '' ) );
					$target   = ! empty( $item['newTab'] ) ? ' target="_blank" rel="noopener noreferrer"' : '';
					$alt      = (string) ( $item['alt'] ?? '' );
					$is_video = 'video' === ( $item['type'] ?? '' );
					$height   = in_array( $item['height'] ?? '', $heights, true ) ? $item['height'] : $heights[ $index % 3 ];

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
					$image_alt = $is_video ? '' : $alt;
					$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'parallax_image selected-work__img', $image_alt ) : '';
					if ( ! $image && '' !== $image_url ) {
						$image = sprintf(
							'<img class="parallax_image selected-work__img" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
							esc_url( $image_url ),
							esc_attr( $image_alt )
						);
					}

					$position = sprintf(
						'--selected-work-pos:%1$s%% %2$s%%;',
						round( min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
						round( min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
					);

					// With a name, the name is the link that the keyboard reaches, and the one on the image is only for the mouse.
					if ( '' !== $title ) {
						$link_attrs = ' tabindex="-1" aria-hidden="true"';
					} else {
						$link_attrs = '' !== $alt ? ' aria-label="' . esc_attr( $alt ) . '"' : '';
					}
					?>
					<li class="parallax_item selected-work__item selected-work__item--<?php echo esc_attr( $height ); ?><?php echo '' !== $link ? ' is--linked' : ''; ?>">
						<div class="parallax_inner selected-work__media" data-parallax-inner style="<?php echo esc_attr( $position ); ?>">
							<div class="parallax_visual" data-parallax-visual>
								<?php if ( '' !== $link ) : ?>
									<a class="selected-work__media-link" href="<?php echo esc_url( $link ); ?>"<?php echo $link_attrs . $target; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
								<?php endif; ?>
									<span class="selected-work__zoom">
										<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
										<?php if ( '' !== $video ) : ?>
											<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
											<video class="parallax_image selected-work__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
										<?php endif; ?>
									</span>
								<?php if ( '' !== $link ) : ?>
									</a>
								<?php endif; ?>
							</div>
						</div>
						<?php if ( '' !== $title ) : ?>
							<h3 class="selected-work__title">
								<?php if ( '' !== $link ) : ?>
									<a class="selected-work__link" href="<?php echo esc_url( $link ); ?>"<?php echo $target; // phpcs:ignore WordPress.Security.EscapeOutput ?>><?php echo esc_html( $title ); ?></a>
								<?php else : ?>
									<?php echo esc_html( $title ); ?>
								<?php endif; ?>
							</h3>
						<?php elseif ( $has_names ) : ?>
							<?php // Keeps the image level with the others. ?>
							<div class="selected-work__title" aria-hidden="true">&nbsp;</div>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>

			<?php if ( $show_cursor ) : ?>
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

			<div class="parallax_a11y">
				<button type="button" data-parallax-prev aria-label="<?php esc_attr_e( 'Previous', 'taapr' ); ?>"></button>
				<button type="button" data-parallax-next aria-label="<?php esc_attr_e( 'Next', 'taapr' ); ?>"></button>
			</div>
		</div>
	<?php endif; ?>

	<?php if ( $has_button ) : ?>
		<div class="selected-work__actions">
			<a class="selected-work__more" href="<?php echo esc_url( $button_url ); ?>"<?php echo ! empty( $attributes['buttonNewTab'] ) ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>>
				<span data-underline-link><?php echo esc_html( $button_text ); ?></span>
				<span class="link-arrow" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="26" height="8" fill="none" viewBox="0 0 26 8"><path fill="currentColor" d="M0 3.682v.5h25v-1H0zm25.354.354a.5.5 0 0 0 0-.708L22.172.146a.5.5 0 1 0-.707.708l2.828 2.828-2.828 2.828a.5.5 0 1 0 .707.708z"/></svg></span>
			</a>
		</div>
	<?php endif; ?>
</div>
