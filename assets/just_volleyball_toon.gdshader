shader_type spatial;
render_mode cull_back, diffuse_toon, specular_disabled;

// Shader estilo "just volleyball" (Godot 4):
// Cel-shading duro de 2 tonos (base + sombra plana).
// El contorno negro ya viene incluido como malla inverted-hull en el .glb.

uniform vec4 albedo_color : source_color = vec4(1.0);
uniform sampler2D albedo_texture : source_color, filter_linear_mipmap;
uniform bool use_texture = true;
uniform float shadow_threshold : hint_range(-1.0, 1.0) = 0.08;
uniform float shadow_brightness : hint_range(0.0, 1.0) = 0.74;

void fragment() {
    vec4 tex = use_texture ? texture(albedo_texture, UV) : vec4(1.0);
    ALBEDO = tex.rgb * albedo_color.rgb;
    ROUGHNESS = 1.0;
    METALLIC = 0.0;
}

void light() {
    float ndl = dot(NORMAL, LIGHT);
    float band = step(shadow_threshold, ndl);
    float shade = mix(shadow_brightness, 1.0, band * ATTENUATION);
    DIFFUSE_LIGHT += ALBEDO * LIGHT_COLOR * shade / PI;
}
