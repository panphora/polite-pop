<?php
defined( 'ABSPATH' ) || exit;

const POLITE_POP_PAGE  = 'polite-pop';
const POLITE_POP_LINKS = 'https://politepop.com';

add_action( 'admin_init', 'polite_pop_register_setting' );
add_action( 'admin_menu', 'polite_pop_admin_menu' );
add_action( 'admin_enqueue_scripts', 'polite_pop_admin_assets' );
add_filter( 'script_loader_tag', 'polite_pop_admin_script_tag', 10, 2 );
add_filter( 'plugin_action_links_' . plugin_basename( POLITE_POP_FILE ), 'polite_pop_action_links' );

function polite_pop_register_setting() {
	register_setting(
		'polite_pop',
		POLITE_POP_OPTION,
		array(
			'type'              => 'string',
			'sanitize_callback' => 'polite_pop_sanitize_option',
			'default'           => '',
			'show_in_rest'      => false,
		)
	);
	register_setting(
		'polite_pop',
		POLITE_POP_PLACEMENT_OPTION,
		array(
			'type'              => 'array',
			'sanitize_callback' => 'polite_pop_sanitize_placement',
			'default'           => polite_pop_default_placement(),
			'show_in_rest'      => false,
		)
	);
}

function polite_pop_sanitize_option( $value ) {
	$parsed = is_string( $value ) ? polite_pop_parse_config( $value ) : array( 'json' => '', 'error' => 'not_json' );
	if ( '' === $parsed['error'] ) {
		return $parsed['json'];
	}
	$previous = (string) get_option( POLITE_POP_OPTION, '' );
	add_settings_error( POLITE_POP_OPTION, 'polite_pop_' . $parsed['error'], polite_pop_error_text( $parsed['error'], '' !== $previous ) );
	return $previous;
}

function polite_pop_error_text( $code, $has_previous = true ) {
	$tail  = $has_previous ? __( 'Polite Pop kept your previous setup.', 'polite-pop' ) : __( 'Nothing was saved.', 'polite-pop' );
	$texts = array(
		'too_long'      => __( 'That setup is larger than 64 KB. Shorten it and save again.', 'polite-pop' ),
		'not_json'      => __( 'That text is not a valid setup. Change an option above, or paste valid JSON or a Polite Pop script tag in Advanced.', 'polite-pop' ),
		'bad_asks'      => __( 'This setup has an empty or broken list of asks. Fix the asks object in Advanced and save again.', 'polite-pop' ),
		'bad_character' => __( 'The character setting must use a plain lowercase name. Pick a character above and save again.', 'polite-pop' ),
	);
	$lead  = isset( $texts[ $code ] ) ? $texts[ $code ] : $texts['not_json'];
	return $lead . ' ' . $tail;
}

function polite_pop_status_text( $placement, $has_setup ) {
	if ( empty( $placement['enabled'] ) ) {
		return __( 'Off. Polite Pop is turned off below.', 'polite-pop' );
	}
	if ( ! $has_setup ) {
		return __( 'Off. Save a setup below to turn Polite Pop on.', 'polite-pop' );
	}
	if ( ! empty( $placement['posts'] ) && ! empty( $placement['pages'] ) ) {
		return __( 'On. Polite Pop runs on your posts and pages.', 'polite-pop' );
	}
	if ( ! empty( $placement['posts'] ) ) {
		return __( 'On. Polite Pop runs on your posts, and anywhere you add [polite_pop].', 'polite-pop' );
	}
	if ( ! empty( $placement['pages'] ) ) {
		return __( 'On. Polite Pop runs on your pages, and anywhere you add [polite_pop].', 'polite-pop' );
	}
	return __( 'On. Polite Pop runs on posts and pages that have [polite_pop].', 'polite-pop' );
}

function polite_pop_admin_menu() {
	add_options_page( 'Polite Pop', 'Polite Pop', 'manage_options', POLITE_POP_PAGE, 'polite_pop_render_page' );
}

function polite_pop_admin_assets( $hook_suffix ) {
	if ( 'settings_page_' . POLITE_POP_PAGE !== $hook_suffix ) {
		return;
	}
	wp_enqueue_style( 'polite-pop-setup', plugins_url( 'setup/setup.css', POLITE_POP_FILE ), array(), POLITE_POP_VERSION );
	wp_enqueue_style( 'polite-pop-admin', plugins_url( 'admin/settings.css', POLITE_POP_FILE ), array( 'polite-pop-setup' ), POLITE_POP_VERSION );
	wp_enqueue_script( 'polite-pop-admin', plugins_url( 'admin/settings.js', POLITE_POP_FILE ), array(), POLITE_POP_VERSION, true );
}

function polite_pop_admin_script_tag( $tag, $handle ) {
	if ( 'polite-pop-admin' !== $handle ) {
		return $tag;
	}
	$tag = preg_replace( '/ type=(["\']).*?\1/', '', $tag );
	return str_replace( '<script ', '<script type="module" ', $tag );
}

function polite_pop_action_links( $links ) {
	$url = admin_url( 'options-general.php?page=' . POLITE_POP_PAGE );
	array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Settings', 'polite-pop' ) . '</a>' );
	return $links;
}

function polite_pop_render_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$json      = (string) get_option( POLITE_POP_OPTION, '' );
	$placement = polite_pop_get_placement();
	$has_setup = null !== polite_pop_page_setup( $json, polite_pop_bundles() );
	$is_on     = ! empty( $placement['enabled'] ) && $has_setup;
	$status    = polite_pop_status_text( $placement, $has_setup );
	?>
	<div class="wrap polite-pop-settings"<?php echo ! empty( $placement['enabled'] ) ? '' : ' data-turned-off'; ?>>
		<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
		<p class="polite-pop-intro"><?php echo esc_html__( 'Choose where Polite Pop appears, who asks, what the card says, when it shows, and where signups go. Nothing changes on your site until you click Save Changes.', 'polite-pop' ); ?></p>
		<div class="polite-pop-surface">
			<div class="polite-pop-bar">
				<p class="polite-pop-status" data-on="<?php echo esc_attr( $is_on ? 'true' : 'false' ); ?>">
					<span class="polite-pop-dot" aria-hidden="true"></span>
					<span><?php echo esc_html( $status ); ?></span>
				</p>
				<div class="polite-pop-bar-actions">
					<p class="polite-pop-unsaved" data-unsaved role="status" hidden><?php echo esc_html__( 'Unsaved changes. Click Save Changes to update your site.', 'polite-pop' ); ?></p>
					<button type="submit" form="polite-pop-form" class="button button-primary"><?php echo esc_html__( 'Save Changes', 'polite-pop' ); ?></button>
				</div>
			</div>
			<section class="polite-pop-top-preview" data-top-preview aria-labelledby="polite-pop-preview-heading">
				<div class="polite-pop-preview-head">
					<h2 id="polite-pop-preview-heading"><?php echo esc_html__( 'Preview', 'polite-pop' ); ?></h2>
					<button type="button" class="polite-pop-run-demo" data-run-demo<?php echo ! empty( $placement['enabled'] ) ? '' : ' disabled'; ?>><?php echo esc_html__( 'Run demo', 'polite-pop' ); ?></button>
				</div>
				<div class="polite-pop-preview-stage">
					<iframe data-top-preview-frame sandbox="allow-scripts allow-same-origin allow-forms" title="<?php echo esc_attr__( 'Live preview of your notice', 'polite-pop' ); ?>"></iframe>
				</div>
			</section>
			<div
				id="polite-pop-setup"
				data-embed
				data-library="<?php echo esc_url( plugins_url( 'js/', POLITE_POP_FILE ) ); ?>"
				data-preview="<?php echo esc_url( plugins_url( 'setup/preview.html', POLITE_POP_FILE ) ); ?>"
				data-links="<?php echo esc_url( POLITE_POP_LINKS ); ?>"
			>
				<?php require plugin_dir_path( POLITE_POP_FILE ) . 'setup/markup.php'; ?>
			</div>
		</div>
		<form id="polite-pop-form" method="post" action="options.php" data-polite-pop-form>
			<?php settings_fields( 'polite_pop' ); ?>
			<input type="hidden" name="<?php echo esc_attr( POLITE_POP_PLACEMENT_OPTION ); ?>[enabled]" value="<?php echo esc_attr( ! empty( $placement['enabled'] ) ? '1' : '0' ); ?>" data-placement-input="enabled">
			<input type="hidden" name="<?php echo esc_attr( POLITE_POP_PLACEMENT_OPTION ); ?>[posts]" value="<?php echo esc_attr( ! empty( $placement['posts'] ) ? '1' : '0' ); ?>" data-placement-input="posts">
			<input type="hidden" name="<?php echo esc_attr( POLITE_POP_PLACEMENT_OPTION ); ?>[pages]" value="<?php echo esc_attr( ! empty( $placement['pages'] ) ? '1' : '0' ); ?>" data-placement-input="pages">
			<div class="polite-pop-footer-bar">
				<?php submit_button( __( 'Save Changes', 'polite-pop' ), 'primary', 'submit', false ); ?>
				<p class="polite-pop-unsaved" data-unsaved-bottom aria-hidden="true" hidden><?php echo esc_html__( 'Unsaved changes. Click Save Changes to update your site.', 'polite-pop' ); ?></p>
			</div>
			<details class="polite-pop-advanced">
				<summary><?php echo esc_html__( 'Advanced', 'polite-pop' ); ?></summary>
				<div class="polite-pop-advanced-body">
					<label class="polite-pop-json-label" for="polite-pop-config"><?php echo esc_html__( 'Setup JSON', 'polite-pop' ); ?></label>
					<textarea id="polite-pop-config" name="<?php echo esc_attr( POLITE_POP_OPTION ); ?>" class="large-text code" rows="12" spellcheck="false" aria-describedby="polite-pop-config-help"><?php echo esc_textarea( polite_pop_pretty( $json ) ); ?></textarea>
					<p id="polite-pop-config-help" class="description"><?php echo esc_html__( 'The choices above fill this box with JSON. You can also edit the JSON directly or paste a script tag from politepop.com/setup/. Empty this box and click Save Changes to turn Polite Pop off.', 'polite-pop' ); ?></p>
				</div>
			</details>
		</form>
	</div>
	<?php
}
