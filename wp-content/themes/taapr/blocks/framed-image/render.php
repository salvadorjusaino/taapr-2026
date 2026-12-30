<?php
/**
 * Front-end render for the "taapr/framed-image" block.
 *
 * An image or video with side margins and an optional caption.
 * initBackgroundVideos() (theme main.js) plays the video while it is on screen.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$caption = trim( wp_kses(
	(string) ( $attributes['caption'] ?? '' ),
	array(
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
	)
) );
if ( '' === trim( wp_strip_all_tags( $caption ) ) ) {
	$caption = '';
}

$video_id = (int) ( $attributes['videoId'] ?? 0 );
$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
if ( '' === $video ) {
	$video = (string) ( $attributes['videoUrl'] ?? '' );
}

// With a video, the image is its cover: seen while the video loads, or if it can't play.
$image_id  = (int) ( $attributes['imageId'] ?? 0 );
$image_url = (string) ( $attributes['imageUrl'] ?? '' );
$alt       = '' === $video ? (string) ( $attributes['imageAlt'] ?? '' ) : '';
$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'framed-image__image', $alt ) : '';
if ( ! $image && '' !== $image_url ) {
	$image = sprintf(
		'<img class="framed-image__image" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
		esc_url( $image_url ),
		esc_attr( $alt )
	);
}

if ( ! $image && '' === $video && '' === $caption ) {
	return;
}

$position = sprintf(
	'--framed-image-pos:%1$s%% %2$s%%;',
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
);
?>
<div class="wp-block-framed-image">
	<div class="framed-image">
		<figure class="framed-image__figure">
			<?php if ( $image || '' !== $video ) : ?>
				<div class="framed-image__media" style="<?php echo esc_attr( $position ); ?>">
					<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<?php if ( '' !== $video ) : ?>
						<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
						<video class="framed-image__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
					<?php endif; ?>
				</div>
			<?php endif; ?>
			<?php if ( '' !== $caption ) : ?>
				<figcaption class="framed-image__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput ?></figcaption>
			<?php endif; ?>
		</figure>
	</div>
</div>
