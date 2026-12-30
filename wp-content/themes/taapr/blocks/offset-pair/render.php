<?php
/**
 * Front-end render for the "taapr/offset-pair" block.
 *
 * Two portrait images or videos at different sizes and heights (1 = small, 2 = large),
 * each with its own caption. "reverse" swaps their sides.
 * initBackgroundVideos() (theme main.js) plays the videos while they are on screen.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$allowed = array(
	'br'     => array(),
	'strong' => array(),
	'b'      => array(),
	'em'     => array(),
	'i'      => array(),
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
);

$figures = array();

foreach ( array_slice( (array) ( $attributes['items'] ?? array() ), 0, 2 ) as $index => $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}

	$caption = trim( wp_kses( (string) ( $item['caption'] ?? '' ), $allowed ) );
	if ( '' === trim( wp_strip_all_tags( $caption ) ) ) {
		$caption = '';
	}

	$video_id = (int) ( $item['videoId'] ?? 0 );
	$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
	if ( '' === $video ) {
		$video = (string) ( $item['videoUrl'] ?? '' );
	}

	// With a video, the image is its cover: seen while the video loads, or if it can't play.
	$image_id  = (int) ( $item['imageId'] ?? 0 );
	$image_url = (string) ( $item['imageUrl'] ?? '' );
	$alt       = '' === $video ? (string) ( $item['imageAlt'] ?? '' ) : '';
	$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'offset-pair__image', $alt ) : '';
	if ( ! $image && '' !== $image_url ) {
		$image = sprintf(
			'<img class="offset-pair__image" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
			esc_url( $image_url ),
			esc_attr( $alt )
		);
	}

	// An item with no media and no caption is not printed.
	if ( ! $image && '' === $video && '' === $caption ) {
		continue;
	}

	$figures[] = array(
		'slot'     => $index + 1,
		'image'    => $image,
		'video'    => $video,
		'caption'  => $caption,
		'position' => sprintf(
			'--offset-pair-pos:%1$s%% %2$s%%;',
			round( min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
			round( min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
		),
	);
}

if ( ! $figures ) {
	return;
}
?>
<div class="wp-block-offset-pair">
	<div class="offset-pair<?php echo ! empty( $attributes['reverse'] ) ? ' offset-pair--reverse' : ''; ?>">
		<?php foreach ( $figures as $figure ) : ?>
			<figure class="offset-pair__item offset-pair__item--<?php echo (int) $figure['slot']; ?>">
				<?php if ( $figure['image'] || '' !== $figure['video'] ) : ?>
					<div class="offset-pair__media" style="<?php echo esc_attr( $figure['position'] ); ?>">
						<?php echo $figure['image']; // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<?php if ( '' !== $figure['video'] ) : ?>
							<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
							<video class="offset-pair__video" data-background-video src="<?php echo esc_url( $figure['video'] . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $figure['image'] ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
						<?php endif; ?>
					</div>
				<?php endif; ?>
				<?php if ( '' !== $figure['caption'] ) : ?>
					<figcaption class="offset-pair__caption"><?php echo $figure['caption']; // phpcs:ignore WordPress.Security.EscapeOutput ?></figcaption>
				<?php endif; ?>
			</figure>
		<?php endforeach; ?>
	</div>
</div>
