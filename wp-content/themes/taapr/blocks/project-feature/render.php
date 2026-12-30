<?php
/**
 * Front-end render for the "taapr/project-feature" block.
 *
 * A tall image or video on one side, and the project name, services and text on the other.
 * "Invert layout" swaps the sides from 768px. Phones always show name, services, media, caption and text.
 * From 768px the title and the text stay on screen while the media scrolls (CSS sticky).
 * initBackgroundVideos() (theme main.js) plays the video while it is on screen.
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

// Clean text of a field, or an empty string if it has no words.
$field = function ( $name, $tags ) use ( $attributes ) {
	$value = trim( wp_kses( (string) ( $attributes[ $name ] ?? '' ), $tags ) );
	return '' !== trim( wp_strip_all_tags( $value ) ) ? $value : '';
};

$title   = $field( 'title', array( 'br' => array() ) );
$tags    = $field( 'tags', array( 'br' => array() ) );
$text    = $field( 'text', $allowed );
$caption = $field( 'caption', $allowed );

// Link of the title: a page of the site or any other address.
$link   = esc_url( trim( (string) ( $attributes['link'] ?? '' ) ) );
$target = ! empty( $attributes['newTab'] ) ? ' target="_blank" rel="noopener noreferrer"' : '';
if ( '' !== $title && '' !== $link ) {
	$title = '<a class="project-feature__link" href="' . $link . '"' . $target . '>' . $title . '</a>';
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
$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'project-feature__img', $alt ) : '';
if ( ! $image && '' !== $image_url ) {
	$image = sprintf(
		'<img class="project-feature__img" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
		esc_url( $image_url ),
		esc_attr( $alt )
	);
}

$has_media = $image || '' !== $video;

if ( '' === $title && '' === $tags && '' === $text && ! $has_media ) {
	return;
}

$position = sprintf(
	'--project-feature-pos:%1$s%% %2$s%%;',
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
);
?>
<div class="project-feature<?php echo ! empty( $attributes['reversed'] ) ? ' project-feature--reversed' : ''; ?>" style="<?php echo esc_attr( $position ); ?>">
	<div class="project-feature__inner">
		<div class="project-feature__content">
			<?php // The title stays on screen along this box, which ends where the text starts. ?>
			<div class="project-feature__track">
				<?php if ( '' !== $title || '' !== $tags ) : ?>
					<div class="project-feature__head">
						<?php if ( '' !== $title ) : ?>
							<h2 class="project-feature__title"><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput ?></h2>
						<?php endif; ?>
						<?php if ( '' !== $tags ) : ?>
							<p class="project-feature__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</div>
			<?php if ( '' !== $text ) : ?>
				<p class="project-feature__text"><?php echo $text; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<?php endif; ?>
		</div>
		<?php if ( $has_media ) : ?>
			<figure class="project-feature__figure">
				<div class="project-feature__media">
					<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<?php if ( '' !== $video ) : ?>
						<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
						<video class="project-feature__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
					<?php endif; ?>
				</div>
				<?php if ( '' !== $caption ) : ?>
					<figcaption class="project-feature__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput ?></figcaption>
				<?php endif; ?>
			</figure>
		<?php endif; ?>
	</div>
</div>
