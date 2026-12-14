<?php
defined( 'ABSPATH' ) || exit;

const POLITE_POP_CONFIGURATOR = 'https://politepop.com/configurator/';
const POLITE_POP_SERVICE      = 'https://politepop.com';
const POLITE_POP_PAGE         = 'polite-pop';

add_action( 'admin_init', 'polite_pop_register_setting' );
add_action( 'admin_menu', 'polite_pop_admin_menu' );
add_action( 'admin_enqueue_scripts', 'polite_pop_admin_assets' );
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
}

function polite_pop_sanitize_option( $value ) {
	$parsed = is_string( $value ) ? polite_pop_parse_config( $value ) : array( 'json' => '', 'error' => 'not_json' );
	if ( '' === $parsed['error'] ) {
		return $parsed['json'];
	}
	add_settings_error( POLITE_POP_OPTION, 'polite_pop_' . $parsed['error'], polite_pop_error_text( $parsed['error'] ) );
	return (string) get_option( POLITE_POP_OPTION, '' );
}

function polite_pop_error_text( $code ) {
	$texts = array(
		'too_long'      => __( 'That setup is larger than 64 KB. Shorten it and save again. Polite Pop kept your previous setup.', 'polite-pop' ),
		'not_json'      => __( 'That text is not a valid setup. Use the configurator or paste your script tag or JSON again. Polite Pop kept your previous setup.', 'polite-pop' ),
		'bad_asks'      => __( 'This setup has an empty or broken list of asks. Fix it in the configurator. Polite Pop kept your previous setup.', 'polite-pop' ),
		'bad_character' => __( 'The character setting must use a plain lowercase name. Pick one in the configurator. Polite Pop kept your previous setup.', 'polite-pop' ),
	);
	return isset( $texts[ $code ] ) ? $texts[ $code ] : $texts['not_json'];
}

function polite_pop_admin_menu() {
	add_options_page( 'Polite Pop', 'Polite Pop', 'manage_options', POLITE_POP_PAGE, 'polite_pop_render_page' );
}

function polite_pop_admin_assets( $hook_suffix ) {
	if ( 'settings_page_' . POLITE_POP_PAGE !== $hook_suffix ) {
		return;
	}
	wp_enqueue_style( 'polite-pop-admin', plugins_url( 'admin/settings.css', POLITE_POP_FILE ), array(), POLITE_POP_VERSION );
	wp_enqueue_script( 'polite-pop-admin', plugins_url( 'admin/settings.js', POLITE_POP_FILE ), array(), POLITE_POP_VERSION, true );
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
	$json    = (string) get_option( POLITE_POP_OPTION, '' );
	$is_on   = null !== polite_pop_page_setup( $json, polite_pop_bundles() );
	$address = add_query_arg( 'embed', '1', POLITE_POP_CONFIGURATOR );
	?>
	<div class="wrap polite-pop-settings">
		<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
		<p><?php echo esc_html__( 'Set up when and how Polite Pop asks your readers. Use the configurator below or paste an existing setup into the box. Click Save Changes when you are ready.', 'polite-pop' ); ?></p>
		<p class="polite-pop-status" data-on="<?php echo esc_attr( $is_on ? 'true' : 'false' ); ?>"><?php echo $is_on ? esc_html__( 'Polite Pop is active and loads in your site footer.', 'polite-pop' ) : esc_html__( 'You have no saved setup yet, so nothing shows on your site.', 'polite-pop' ); ?></p>
		<form method="post" action="options.php" data-polite-pop-form>
			<?php settings_fields( 'polite_pop' ); ?>
			<h2><?php echo esc_html__( 'Configurator', 'polite-pop' ); ?></h2>
			<div class="polite-pop-configurator" data-configurator data-src="<?php echo esc_url( $address ); ?>" data-origin="<?php echo esc_attr( POLITE_POP_SERVICE ); ?>" data-title="<?php echo esc_attr__( 'Polite Pop configurator', 'polite-pop' ); ?>">
				<p><?php echo esc_html__( 'Design your notice with a live preview right on this screen. The configurator loads from politepop.com. It opens only when you click the button below. Your changes fill in the setup box.', 'polite-pop' ); ?></p>
				<p><button type="button" class="button button-secondary" data-open-configurator><?php echo esc_html__( 'Open configurator', 'polite-pop' ); ?></button></p>
			</div>
			<h2><label for="polite-pop-config"><?php echo esc_html__( 'Setup', 'polite-pop' ); ?></label></h2>
			<textarea id="polite-pop-config" name="<?php echo esc_attr( POLITE_POP_OPTION ); ?>" class="large-text code" rows="14" spellcheck="false" aria-describedby="polite-pop-config-help"><?php echo esc_textarea( polite_pop_pretty( $json ) ); ?></textarea>
			<p id="polite-pop-config-help" class="description"><?php echo esc_html__( 'The configurator fills this box with your setup as JSON. You can also paste the script tag from politepop.com/configurator/ instead. Save an empty box to turn Polite Pop off.', 'polite-pop' ); ?></p>
			<p class="polite-pop-unsaved" data-unsaved hidden><?php echo esc_html__( 'You have unsaved changes. Click Save Changes to update your site.', 'polite-pop' ); ?></p>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
