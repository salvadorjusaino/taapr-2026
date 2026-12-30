<?php
/**
 * Front-end render for the "taapr/project-collage" block.
 *
 * Title (with an optional link), tags and description, with three staggered images or videos:
 * 1 wide (left), 2 tall (right), 3 large wide (bottom). Each one has its own caption.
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

// Clean text, or an empty string if it has no words.
$clean = function ( $value, $tags ) {
	$value = trim( wp_kses( is_string( $value ) ? $value : '', $tags ) );
	return '' !== trim( wp_strip_all_tags( $value ) ) ? $value : '';
};

$level = (int) ( $attributes['titleLevel'] ?? 2 );
if ( $level < 1 || $level > 6 ) {
	$level = 2;
}

$title       = $clean( $attributes['title'] ?? '', array( 'em' => array(), 'i' => array(), 'br' => array() ) );
$tags        = $clean( $attributes['tags'] ?? '', array( 'br' => array() ) );
$description = $clean( $attributes['description'] ?? '', $allowed );

// Link of the title: a page of the site or any other address.
$link   = esc_url( trim( (string) ( $attributes['titleUrl'] ?? '' ) ) );
$target = ! empty( $attributes['titleNewTab'] ) ? ' target="_blank" rel="noopener noreferrer"' : '';
if ( '' !== $title && '' !== $link ) {
	$title = '<a class="project-collage__title-link" href="' . $link . '"' . $target . '>' . $title . '</a>';
}

$has_intro = '' !== $title || '' !== $tags || '' !== $description;

$figures = array();

foreach ( array_slice( (array) ( $attributes['items'] ?? array() ), 0, 3 ) as $index => $item ) {
	if ( ! is_array( $item ) ) {
		continue;
	}

	$caption = $clean( $item['caption'] ?? '', $allowed );

	$video_id = (int) ( $item['videoId'] ?? 0 );
	$video    = $video_id ? (string) wp_get_attachment_url( $video_id ) : '';
	if ( '' === $video ) {
		$video = (string) ( $item['videoUrl'] ?? '' );
	}

	// With a video, the image is its cover: seen while the video loads, or if it can't play.
	$image_id  = (int) ( $item['imageId'] ?? 0 );
	$image_url = (string) ( $item['imageUrl'] ?? '' );
	$alt       = '' === $video ? (string) ( $item['imageAlt'] ?? '' ) : '';
	$image     = $image_id ? taapr_get_attachment_image_full_clean( $image_id, 'project-collage__image', $alt ) : '';
	if ( ! $image && '' !== $image_url ) {
		$image = sprintf(
			'<img class="project-collage__image" src="%1$s" alt="%2$s" loading="lazy" decoding="async" />',
			esc_url( $image_url ),
			esc_attr( $alt )
		);
	}

	// An item with no media and no caption is not printed.
	if ( ! $image && '' === $video && '' === $caption ) {
		continue;
	}

	// The slot keeps each item in its place, even if another one is empty.
	$figures[] = array(
		'slot'     => $index + 1,
		'image'    => $image,
		'video'    => $video,
		'caption'  => $caption,
		'position' => sprintf(
			'--project-collage-pos:%1$s%% %2$s%%;',
			round( min( 1, max( 0, (float) ( $item['focalPoint']['x'] ?? 0.5 ) ) ) * 100, 2 ),
			round( min( 1, max( 0, (float) ( $item['focalPoint']['y'] ?? 0.5 ) ) ) * 100, 2 )
		),
	);
}

if ( ! $has_intro && ! $figures ) {
	return;
}
?>
<div class="wp-block-project-collage">
	<div class="project-collage">
		<?php if ( $has_intro ) : ?>
			<div class="project-collage__intro">
				<?php if ( '' !== $title ) : ?>
					<h<?php echo (int) $level; ?> class="project-collage__title"><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput ?></h<?php echo (int) $level; ?>>
				<?php endif; ?>
				<?php if ( '' !== $tags ) : ?>
					<p class="project-collage__tags"><?php echo $tags; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
				<?php endif; ?>
				<?php if ( '' !== $description ) : ?>
					<p class="project-collage__description"><?php echo $description; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<?php foreach ( $figures as $figure ) : ?>
			<figure class="project-collage__item project-collage__item--<?php echo (int) $figure['slot']; ?>">
				<?php if ( $figure['image'] || '' !== $figure['video'] ) : ?>
					<div class="project-collage__media" style="<?php echo esc_attr( $figure['position'] ); ?>">
						<?php echo $figure['image']; // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<?php if ( '' !== $figure['video'] ) : ?>
							<?php // Background video. #t shows its first frame on iPhone when there is no cover. ?>
							<video class="project-collage__video" data-background-video src="<?php echo esc_url( $figure['video'] . '#t=0.001' ); ?>" muted loop playsinline disablepictureinpicture disableremoteplayback preload="<?php echo $figure['image'] ? 'none' : 'metadata'; ?>" tabindex="-1" aria-hidden="true"></video>
						<?php endif; ?>
					</div>
				<?php endif; ?>
				<?php if ( '' !== $figure['caption'] ) : ?>
					<figcaption class="project-collage__caption"><?php echo $figure['caption']; // phpcs:ignore WordPress.Security.EscapeOutput ?></figcaption>
				<?php endif; ?>
			</figure>
		<?php endforeach; ?>
	</div>
</div>
