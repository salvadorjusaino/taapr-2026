<?php
/**
 * Front-end render for the "taapr/industries" block.
 *
 * Label, title and a row of industries that moves as a marquee.
 * initMarqueeScrollDirection() (theme main.js) moves the row.
 * initPreviewFollower() (theme main.js) shows the image or video of each name next to the cursor.
 * initBackgroundVideos() (theme main.js) plays the videos of the cards on phones.
 * Without JavaScript the row scrolls sideways.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$subtitle = trim( (string) ( $attributes['subtitle'] ?? '' ) );
$title    = trim( (string) ( $attributes['title'] ?? '' ) );
$speed    = min( 90, max( 10, (int) ( $attributes['speed'] ?? 30 ) ) );
$overlay  = min( 80, max( 0, (int) ( $attributes['overlay'] ?? 65 ) ) );

// Industries without a name are left out.
$items = array();
foreach ( (array) ( $attributes['items'] ?? array() ) as $item ) {
	if ( is_array( $item ) && '' !== trim( wp_strip_all_tags( (string) ( $item['label'] ?? '' ) ) ) ) {
		$items[] = $item;
	}
}

if ( '' === $subtitle && '' === $title && ! $items ) {
	return;
}
?>
<div class="industries" style="<?php echo esc_attr( '--industries-overlay:' . ( $overlay / 100 ) . ';' ); ?>">
	<?php if ( '' !== $subtitle || '' !== $title ) : ?>
		<div class="industries__head">
			<?php if ( '' !== $subtitle ) : ?>
				<p class="industries__eyebrow"><?php echo wp_kses_post( $subtitle ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $title ) : ?>
				<h2 class="industries__lead"><?php echo wp_kses_post( $title ); ?></h2>
			<?php endif; ?>
		</div>
	<?php endif; ?>
	<?php if ( $items ) : ?>
		<div class="industries__rows" data-follower-wrap="">
			<div data-marquee-play="false" data-marquee-duplicate="2" data-marquee-scroll-direction-target="left" data-marquee-direction="left" data-marquee-status="normal" data-marquee-speed="<?php echo esc_attr( $speed ); ?>" data-marquee-scroll-speed="30" data-marquee-pause-on-hover="true" class="marquee-advanced">
				<div data-marquee-scroll-target="" class="marquee-advanced__scroll">
					<div data-marquee-collection-target="" class="marquee-advanced__collection" data-follower-collection="">
						<?php foreach ( $items as $item ) : ?>
							<?php
							$label = wp_kses_post( trim( (string) $item['label'] ) );
							$url   = trim( (string) ( $item['url'] ?? '' ) );

							$video_id = (int) ( $item['videoId'] ?? 0 );
							$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
							if ( '' === $video ) {
								$video = (string) ( $item['videoUrl'] ?? '' );
							}

							// With a video, the image is its cover: seen while the video loads, or if it can't play.
							$image_id  = (int) ( $item['imageId'] ?? 0 );
							$image_url = (string) ( $item['imageUrl'] ?? '' );
							$alt       = '' === $video ? (string) ( $item['imageAlt'] ?? '' ) : '';
							$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'industries__img preview-item__visual-img', $alt ) : '';
							if ( ! $image && '' !== $image_url ) {
								$image = sprintf(
									'<img class="industries__img preview-item__visual-img" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
									esc_url( $image_url ),
									esc_attr( $alt )
								);
							}

							$position = sprintf(
								'--industries-pos:%1$s%% %2$s%%;',
								round( min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
								round( min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
							);
							?>
							<div class="industries__row" data-follower-item="">
								<div class="industries__content">
									<?php if ( '' !== $url ) : ?>
										<a class="industries__link" href="<?php echo esc_url( $url ); ?>"<?php echo ! empty( $item['opensInNewTab'] ) ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $label; // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
									<?php else : ?>
										<span class="industries__link"><?php echo $label; // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
									<?php endif; ?>
								</div>
								<?php if ( $image || '' !== $video ) : ?>
									<figure class="industries__media preview-item__visual" data-follower-visual="" style="<?php echo esc_attr( $position ); ?>">
										<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
										<?php if ( '' !== $video ) : ?>
											<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
											<video class="industries__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
										<?php endif; ?>
									</figure>
								<?php endif; ?>
							</div>
						<?php endforeach; ?>
					</div>
				</div>
			</div>
			<div data-follower-cursor="" class="preview-follower" aria-hidden="true">
				<div data-follower-cursor-inner="" class="preview-follower__inner"></div>
			</div>
		</div>
	<?php endif; ?>
</div>
