<?php
define( 'ABSPATH', __DIR__ . '/' );

$calls     = array();
$options   = array();
$multisite = false;

function wp_json_encode( $data, $flags = 0, $depth = 512 ) {
	return json_encode( $data, $flags, $depth );
}
function add_action() {}
function add_filter() {}
function is_admin() {
	return true;
}
function get_option( $name, $fallback = false ) {
	global $options;
	return isset( $options[ $name ] ) ? $options[ $name ] : $fallback;
}
function plugins_url( $path, $file ) {
	return 'https://example.com/wp-content/plugins/polite-pop/' . $path;
}
function plugin_dir_path( $file ) {
	return dirname( $file ) . '/';
}
function plugin_basename( $file ) {
	return 'polite-pop/polite-pop.php';
}
function admin_url( $path = '' ) {
	return 'https://example.com/wp-admin/' . $path;
}
function is_multisite() {
	global $multisite;
	return $multisite;
}
function is_subdomain_install() {
	return false;
}
function get_current_blog_id() {
	return 3;
}
function wp_enqueue_script() {
	global $calls;
	$calls[] = array( 'enqueue', func_get_args() );
}
function wp_add_inline_script() {
	global $calls;
	$calls[] = array( 'inline', func_get_args() );
}
function add_settings_error() {
	global $calls;
	$calls[] = array( 'settings_error', func_get_args() );
}
function __( $text ) {
	return $text;
}
function esc_html( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES );
}
function esc_attr( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES );
}
function esc_textarea( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES );
}
function esc_url( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES );
}
function esc_html__( $text ) {
	return esc_html( $text );
}
function esc_attr__( $text ) {
	return esc_attr( $text );
}
function current_user_can( $capability ) {
	return 'manage_options' === $capability;
}
function get_admin_page_title() {
	return 'Polite Pop';
}
function settings_fields( $group ) {
	echo '<input type="hidden" name="option_page" value="' . esc_attr( $group ) . '">';
}
function submit_button() {
	echo '<button type="submit">Save</button>';
}
function add_query_arg( $key, $value, $url ) {
	return $url . '?' . $key . '=' . $value;
}

$input = json_decode( file_get_contents( $argv[1] ), true );
require $input['plugin'] . '/polite-pop.php';

$out = array();
foreach ( $input['cases'] as $case ) {
	$calls     = array();
	$options   = array( 'polite_pop_config' => isset( $case['option'] ) ? $case['option'] : '' );
	$multisite = ! empty( $case['multisite'] );
	if ( 'parse' === $case['kind'] ) {
		$out[] = polite_pop_parse_config( $case['input'] );
	} elseif ( 'setup' === $case['kind'] ) {
		$out[] = polite_pop_page_setup( $case['input'], $case['bundles'], isset( $case['key'] ) ? $case['key'] : '' );
	} elseif ( 'enqueue' === $case['kind'] ) {
		polite_pop_enqueue();
		$out[] = $calls;
	} elseif ( 'sanitize' === $case['kind'] ) {
		$returned = polite_pop_sanitize_option( $case['input'] );
		$out[]    = array(
			'returned' => $returned,
			'calls'    => $calls,
		);
	} elseif ( 'render' === $case['kind'] ) {
		ob_start();
		polite_pop_render_page();
		$out[] = ob_get_clean();
	}
}
echo json_encode( $out );
