<?php
/**
 * Front-end render for the "taapr/snap-panels" block.
 *
 * Full-screen panels, one after another: image or video, title and button.
 * initSnapPanels() (theme main.js) adds the snap (Lenis Snap), the blur between panels and the
 * fixed titles. initBackgroundVideos() (theme main.js) plays the videos that are on screen.
 * Without JavaScript the panels scroll like any other section.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$panels = array();
foreach ( (array) ( $attributes['panels'] ?? array() ) as $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}
	$panel = array(
		'title'   => trim( (string) ( $item['title'] ?? '' ) ),
		'label'   => trim( (string) ( $item['buttonLabel'] ?? '' ) ),
		'url'     => trim( (string) ( $item['url'] ?? '' ) ),
		'newTab'  => ! empty( $item['newTab'] ),
		'imageId' => (int) ( $item['imageId'] ?? 0 ),
		'image'   => (string) ( $item['imageUrl'] ?? '' ),
		'videoId' => (int) ( $item['videoId'] ?? 0 ),
		'video'   => (string) ( $item['videoUrl'] ?? '' ),
		'alt'     => (string) ( $item['imageAlt'] ?? '' ),
		'x'       => min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ),
		'y'       => min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ),
	);
	if ( '' !== $panel['title'] || $panel['imageId'] || '' !== $panel['image'] || $panel['videoId'] || '' !== $panel['video'] ) {
		$panels[] = $panel;
	}
}

if ( ! $panels ) {
	return;
}

$overlay  = min( 80, max( 0, (int) ( $attributes['overlay'] ?? 40 ) ) );
?>
<div class="snap-panels" data-snap-panels style="<?php echo esc_attr( '--snap-panels-overlay:' . ( $overlay / 100 ) . ';' ); ?>">
	<?php foreach ( $panels as $panel ) : ?>
		<?php
		$video = $panel['videoId'] ? (string) wp_get_attachment_url( $panel['videoId'] ) : '';
		if ( '' === $video ) {
			$video = $panel['video'];
		}
		// With a video, the image is its cover: seen while the video loads, or if it can't play.
		if ( '' !== $video ) {
			$panel['alt'] = '';
		}
		$image = $panel['imageId'] ? taapr_get_attachment_image_full_clean( $panel['imageId'], 'snap-panels__img', $panel['alt'] ) : '';
		if ( ! $image && '' !== $panel['image'] ) {
			$image = sprintf(
				'<img class="snap-panels__img" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
				esc_url( $panel['image'] ),
				esc_attr( $panel['alt'] )
			);
		}
		// Focal point: a variable on the media box, so it also works with the theme's image function.
		$position = sprintf( '--snap-panels-pos:%s%% %s%%;', round( $panel['x'] * 100, 2 ), round( $panel['y'] * 100, 2 ) );
		?>
		<section class="snap-panels__panel" data-snap-panel>
			<div class="snap-panels__media" style="<?php echo esc_attr( $position ); ?>">
				<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<?php if ( '' !== $video ) : ?>
					<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
					<video class="snap-panels__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
				<?php endif; ?>
			</div>
			<div class="snap-panels__content">
				<?php if ( '' !== $panel['title'] ) : ?>
					<h2 class="snap-panels__title"><?php
					// Masked words, as in reveal-heading-text. The space between them lets the title wrap.
					foreach ( preg_split( '/\s+/', $panel['title'] ) as $w => $word ) {
						printf(
							'%1$s<span class="snap-panels__word"><span class="snap-panels__word-inner" style="--i:%2$d">%3$s</span></span>',
							$w ? ' ' : '',
							(int) $w,
							esc_html( $word )
						);
					}
					?></h2>
				<?php endif; ?>
				<?php if ( '' !== $panel['label'] ) : ?>
					<?php // Global button: .btn-animate-chars (theme stylesheet) and initButtonCharacterStagger() (theme main.js). ?>
					<a class="btn-animate-chars snap-panels__button" aria-label="<?php echo esc_attr( $panel['label'] . ( '' !== $panel['title'] ? ': ' . $panel['title'] : '' ) ); ?>"<?php echo '' !== $panel['url'] ? ' href="' . esc_url( $panel['url'] ) . '"' : ''; ?><?php echo $panel['newTab'] ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>>
						<div class="btn-animate-chars__bg"></div>
						<span data-button-animate-chars="" class="btn-animate-chars__text"><?php echo esc_html( $panel['label'] ); ?></span>
					</a>
				<?php endif; ?>
			</div>
		</section>
	<?php endforeach; ?>
	<?php // Fixed layer that blurs the page between panels. Off until initSnapPanels() runs. ?>
	<div class="snap-panels__overlay" data-snap-overlay aria-hidden="true"></div>
</div>
