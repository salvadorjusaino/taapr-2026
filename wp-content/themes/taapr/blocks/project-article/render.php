<?php
/**
 * Front-end render for the "taapr/project-article" block.
 *
 * Left column: optional subheading, and an image or video with its caption.
 * Right column: the inner blocks (paragraphs, headings, lists, images, videos).
 * initBackgroundVideos() (theme main.js) plays the videos while they are on screen.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    HTML of the inner blocks.
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$allowed_subheading = array(
	'br' => array(),
	'em' => array(),
	'i'  => array(),
);
$allowed_caption    = array(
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

$subheading = trim( wp_kses( (string) ( $attributes['subheading'] ?? '' ), $allowed_subheading ) );
$subheading = '' === trim( wp_strip_all_tags( $subheading ) ) ? '' : $subheading;
$caption    = trim( wp_kses( (string) ( $attributes['caption'] ?? '' ), $allowed_caption ) );
$caption    = '' === trim( wp_strip_all_tags( $caption ) ) ? '' : $caption;

$video_id = (int) ( $attributes['videoId'] ?? 0 );
$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
if ( '' === $video ) {
	$video = (string) ( $attributes['videoUrl'] ?? '' );
}

// With a video, the image is its cover: seen while the video loads, or if it can't play.
$image_id  = (int) ( $attributes['imageId'] ?? 0 );
$image_url = (string) ( $attributes['imageUrl'] ?? '' );
$alt       = '' === $video ? (string) ( $attributes['imageAlt'] ?? '' ) : '';
$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'project-article__image', $alt ) : '';
if ( ! $image && '' !== $image_url ) {
	$image = sprintf(
		'<img class="project-article__image" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
		esc_url( $image_url ),
		esc_attr( $alt )
	);
}

$position = sprintf(
	'--project-article-pos:%1$s%% %2$s%%;',
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
	round( min( 1, max( 0, (float) ( $attributes['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
);

// Empty paragraphs, headings and videos left from the starting layout are not printed.
$content = trim( (string) preg_replace( '#<(p|h[1-6]|figure)\b[^>]*>\s*</\1>#', '', (string) $content ) );

// Videos in the text with "Playback controls" off play like the other background videos.
if ( str_contains( $content, '<video' ) ) {
	$tags = new WP_HTML_Tag_Processor( $content );
	while ( $tags->next_tag( 'VIDEO' ) ) {
		if ( null !== $tags->get_attribute( 'controls' ) ) {
			continue;
		}
		$tags->remove_attribute( 'autoplay' );
		foreach ( array( 'data-background-video', 'muted', 'loop', 'playsinline' ) as $name ) {
			$tags->set_attribute( $name, true );
		}
		$tags->set_attribute( 'preload', $tags->get_attribute( 'poster' ) ? 'none' : 'metadata' );
	}
	$content = $tags->get_updated_html();
}

$has_media   = $image || '' !== $video;
$has_figure  = $has_media || '' !== $caption;
$has_aside   = $has_figure || '' !== $subheading;
$has_content = (bool) preg_match( '/<(img|video|iframe)\b/i', $content ) || '' !== trim( wp_strip_all_tags( $content ) );

if ( ! $has_aside && ! $has_content ) {
	return;
}
?>
<div class="wp-block-project-article">
	<div class="project-article<?php echo $has_aside ? '' : ' project-article--no-aside'; ?>">
		<?php if ( $has_aside ) : ?>
			<div class="project-article__aside">
				<?php if ( '' !== $subheading ) : ?>
					<p class="project-article__subheading"><?php echo $subheading; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
				<?php endif; ?>
				<?php if ( $has_figure ) : ?>
					<figure class="project-article__figure">
						<?php if ( $has_media ) : ?>
							<div class="project-article__media" style="<?php echo esc_attr( $position ); ?>">
								<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput ?>
								<?php if ( '' !== $video ) : ?>
									<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
									<video class="project-article__video" data-background-video src="<?php echo esc_url( $video . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $image ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
								<?php endif; ?>
							</div>
						<?php endif; ?>
						<?php if ( '' !== $caption ) : ?>
							<figcaption class="project-article__caption"><?php echo $caption; // phpcs:ignore WordPress.Security.EscapeOutput ?></figcaption>
						<?php endif; ?>
					</figure>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<?php if ( $has_content ) : ?>
			<div class="project-article__content">
				<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput -- inner blocks, already rendered by WordPress. ?>
			</div>
		<?php endif; ?>
	</div>
</div>
