<?php
/**
 * Front-end render for the "taapr/case-study-hero" block.
 *
 * A full-width image or video with its credit, a title (optionally a link), a tag and an excerpt.
 * initBackgroundVideos() (theme main.js) plays the video while it is on screen.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$allowed_title = array(
	'br' => array(),
	'em' => array(),
	'i'  => array(),
);
$allowed_text  = array(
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

$caption = trim( wp_kses( (string) ( $attributes['caption'] ?? '' ), $allowed_text ) );
$caption = '' === trim( wp_strip_all_tags( $caption ) ) ? '' : $caption;
$title   = trim( wp_kses( (string) ( $attributes['title'] ?? '' ), $allowed_title ) );
$title   = '' === trim( wp_strip_all_tags( $title ) ) ? '' : $title;
$excerpt = trim( wp_kses( (string) ( $attributes['excerpt'] ?? '' ), $allowed_text ) );
$excerpt = '' === trim( wp_strip_all_tags( $excerpt ) ) ? '' : $excerpt;
$tag     = trim( wp_kses( (string) ( $attributes['tag'] ?? '' ), array() ) );

$title_url   = (string) ( $attributes['titleUrl'] ?? '' );
$title_level = (int) ( $attributes['titleLevel'] ?? 1 );
$title_tag   = 'h' . ( $title_level >= 1 && $title_level <= 6 ? $title_level : 1 );

$video_id = (int) ( $attributes['videoId'] ?? 0 );
$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
if ( '' === $video ) {
	$video = (string) ( $attributes['videoUrl'] ?? '' );
}

// With a video, the image is its cover: seen while the video loads, or if it can't play.
$image_id  = (int) ( $attributes['imageId'] ?? 0 );
$image_url = (string) ( $attributes['imageUrl'] ?? '' );
$alt       = '' === $video ? (string) ( $attributes['imageAlt'] ?? '' ) : '';
$image     = $image_id ? (string) taapr_get_attachment_image_full_clean( $image_id, 'case-study-hero__image', $alt ) : '';
if ( '' === $image && '' !== $image_url ) {
	$image = sprintf(
		'<img class="case-study-hero__image" src="%1$s" alt="%2$s" />',
		esc_url( $image_url ),
		esc_attr( $alt )
	);
}

// First image of the page: it loads right away, never lazy.
if ( '' !== $image ) {
	$tags = new WP_HTML_Tag_Processor( $image );
	if ( $tags->next_tag( 'IMG' ) ) {
		$tags->set_attribute( 'loading', 'eager' );
		$tags->set_attribute( 'fetchpriority', 'high' );
		$image = $tags->get_updated_html();
	}
}

$has_media = '' !== $image || '' !== $video;

if ( ! $has_media && '' === $caption . $title . $tag . $excerpt ) {
	return;
}

$position = sprintf(
	'--case-study-hero-pos:%1$s%% %2$s%%;',
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
);
?>
<div class="wp-block-case-study-hero">
	<div class="case-study-hero">
		<?php if ( $has_media ) : ?>
			<figure class="case-study-hero__media" style="<?php echo esc_attr( $position ); ?>">
				<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<?php if ( '' !== $video ) : ?>
					<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
					<video class="case-study-hero__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo '' !== $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
				<?php endif; ?>
			</figure>
		<?php endif; ?>
		<?php if ( '' !== $caption ) : ?>
			<p class="case-study-hero__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
		<?php endif; ?>
		<?php if ( '' !== $title ) : ?>
			<<?php echo $title_tag; // phpcs:ignore WordPress.Security.EscapeOutput ?> class="case-study-hero__title">
				<?php if ( '' !== $title_url ) : ?>
					<a class="case-study-hero__title-link" href="<?php echo esc_url( $title_url ); ?>"<?php echo empty( $attributes['titleNewTab'] ) ? '' : ' target="_blank" rel="noopener noreferrer"'; ?>><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
				<?php else : ?>
					<?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<?php endif; ?>
			</<?php echo $title_tag; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
		<?php endif; ?>
		<?php if ( '' !== $tag || '' !== $excerpt ) : ?>
			<div class="case-study-hero__meta">
				<?php if ( '' !== $tag ) : ?>
					<p class="case-study-hero__tag"><?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
				<?php endif; ?>
				<?php if ( '' !== $excerpt ) : ?>
					<p class="case-study-hero__excerpt"><?php echo $excerpt; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</div>
