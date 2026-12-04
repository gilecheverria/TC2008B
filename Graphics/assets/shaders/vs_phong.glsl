#version 300 es
in vec4 a_position;
in vec3 a_normal;

uniform mat4 u_worldViewProjection;

//Uniforms for lightining
uniform mat4 u_world; //transformations on the object. now we apply it to the normal.
uniform mat4 u_worldInverseTransform;

uniform vec3 u_lightWorldPosition;
uniform vec3 u_viewWorldPosition;

//variable to share data with the Fragment shader.
out vec3 v_normalVector;
out vec3 v_surfToLight;

void main() {
    v_normalVector = (u_worldInverseTransform * vec4(a_normal,0)).xyz;

    //Position after transforming the object
    vec3 transformedPos = (u_world * a_position).xyz;

    v_surfToLight = u_lightWorldPosition - transformedPos;

    gl_Position = u_worldViewProjection * a_position;

}
