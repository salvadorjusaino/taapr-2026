<?php
/**
 * Front-end render for the "taapr/image-duo" block.
 *
 * Two equal portrait images or videos side by side with wide margins, each with its own caption.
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
	$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'image-duo__image', $alt ) : '';
	if ( ! $image && '' !== $image_url ) {
		$image = sprintf(
			'<img class="image-duo__image" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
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
			'--image-duo-pos:%1$s%% %2$s%%;',
			round( min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
			round( min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
		),
	);
}

if ( ! $figures ) {
	return;
}
?>
<div class="wp-block-image-duo">
	<div class="image-duo">
		<?php foreach ( $figures as $figure ) : ?>
			<figure class="image-duo__item image-duo__item--<?php echo (int) $figure['slot']; ?>">
				<?php if ( $figure['image'] || '' !== $figure['video'] ) : ?>
					<div class="image-duo__media" style="<?php echo esc_attr( $figure['position'] ); ?>">
						<?php echo $figure['image']; // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<?php if ( '' !== $figure['video'] ) : ?>
							<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
							<video class="image-duo__video" data-background-video src="<?php echo esc_url( $figure['video'] . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $figure['image'] ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
						<?php endif; ?>
					</div>
				<?php endif; ?>
				<?php if ( '' !== $figure['caption'] ) : ?>
					<figcaption class="image-duo__caption"><?php echo $figure['caption']; // phpcs:ignore WordPress.Security.EscapeOutput ?></figcaption>
				<?php endif; ?>
			</figure>
		<?php endforeach; ?>
	</div>
</div>
