//Adam Hume - Project #2
/*
This no longer resembles the guide I followed "https://webgl2fundamentals.org/webgl/lessons/webgl-instanced-drawing.html"
I am still referencing it here as it is still technically built off the information I had learned from it

This uses no external libraries.
*/
// Gamepad
function gamepad() {
	// Grab the first connected gamepad
	const gp = navigator.getGamepads()[0];

	if (gp) {
		// axes[0] & axes[1] are Left Stick X & Y (-1.0 to 1.0)
		// axes[2] & axes[3] are Right Stick X & Y (-1.0 to 1.0)
		mx = gp.axes[0];
		my = gp.axes[1];
		if (Math.abs(mx)<0.01) mx=0;
		if (Math.abs(my)<0.01) my=0;
		ax = gp.axes[2]*2;
		ay = gp.axes[3]*2;
			`Controller: ${gp.id}\n` +
			`Left Stick:  X = ${gp.axes[0].toFixed(2)}, Y = ${gp.axes[1].toFixed(2)}\n` +
			`Right Stick: X = ${gp.axes[2].toFixed(2)}, Y = ${gp.axes[3].toFixed(2)}`;
		jp = gp.buttons[0].value;
		let oldbk = bk;
		bk = gp.buttons[1].value;
		yk = gp.buttons[2].value;
		xk = gp.buttons[3].value;
		if (bk&&!oldbk) {k4=true;}
		let oldshlb = shlb;
		let oldshrb = shrb;
		shlb = gp.buttons[4].value;
		shrb = gp.buttons[5].value;
		if (shlb&&!oldshlb&&tileSelect.value>0) {tileSelect.value-=1; tileSlider.value=tileSelect.value}
		if (shrb&&!oldshrb&&tileSelect.value<15) {tileSelect.value=1+Number(tileSelect.value); tileSlider.value=tileSelect.value}
	}
}
// Degree Sine/Cosine functions (not used in this project)
Math.dsin = function(degrees) {
    return Math.sin(degrees * Math.PI / 180);
};
Math.dcos = function(degrees) {
    return Math.cos(degrees * Math.PI / 180);
};
// modulo function
function mod(num, mod) {
	return ((num % mod) + mod) % mod;
// clamp function
}
function clamp(val, min, max) { 
	return Math.min(Math.max(val, min), max);
}
// distance check (not used in this lab)
function checkdist(x1, y1, x2, y2, dist) {
	console.log(((x1-x2)**2+(y1-y2)**2)-dist**2);
	return (((x1-x2)**2+(y1-y2)**2)<=dist**2);
}
// angle fetch (not used in this lab)
function getangle(x1, y1, x2, y2) {
	return (Math.atan2(x1-x2,y1-y2));
}
function angDiff(a1, a2) {
  let diff = (a2 - a1 + 180) % 360 - 180;
  return diff < -180 ? diff + 360 : diff;
}

// Obtains normal (used for projection matrix) (not used in this lab)
function getnormal(xw, yw, zw) {
	let l = Math.hypot(xw, yw, zw);
	return [xw /= l, yw /= l, zw /= l];
}
function mult4(mat1, mat2) {
	let mult = new Float32Array(16);
	for (let xi = 0; xi<4; xi++) {
		for (let yi = 0; yi<4; yi++) {
			for (let ii = 0; ii<4; ii++) {
				mult[xi + yi*4] += mat1[xi + ii*4] * mat2[ii + yi*4];
			}
		}
	}
	return mult;
}
// Obtains translation matrix
function matTrans(x,y,z) {
	return new Float32Array([
		1, 0, 0, 0,
		0, 1, 0, 0,
		0, 0, 1, 0,
		x, y, z, 1
	])
}
// Obtains scale matrix
function matScale(sx,sy,sz) {
	return new Float32Array([
		sx, 0, 0, 0,
		0, sy, 0, 0,
		0, 0, sz, 0,
		0, 0, 0, 1
	])
}
// Obtains x rotation matrix
function matRotx(x,y,z,ang) {
	const c = Math.dcos(ang);
	const s = Math.dsin(ang);
	return new Float32Array([
		1, 0, 0, 0,
		0, c, -s, 0,
		0, s, c, 0,
		x, y, z, 1
	])
}
// Obtains y rotation matrix
function matRoty(ang) {
	const c = Math.dcos(ang);
	const s = Math.dsin(ang);
	return new Float32Array([
		c, 0, s, 0,
		0, 1, 0, 0,
		-s, 0, c, 0,
		0, 0, 0, 1
	])
}
// Obtains z rotation matrix
function matRotz(ang) {
	const c = Math.dcos(ang);
	const s = Math.dsin(ang);
	return new Float32Array([
		c, -s, 0, 0,
		s, c, 0, 0,
		0, 0, 1, 0,
		0, 0, 0, 1
	])
}
// function for creating matrices from scratch (Left over from proj 1) (Not used in this lab)
function createMat(x, y, z, sx, sy, sz, angle) {
	const c = Math.cos(angle);
	const s = Math.sin(angle);
	return new Float32Array([
		 c * sx,	s * sx,		0,			0,
		-s * sy,	c * sy,		0,			0,
		 0,			0,			1 * sz,		0,
		 x,			y,			z,			1
]);}
function rotMat(x, y, z, ax = 0, ay = 0, az = 0, ord = 'yxz') {
	const cx = Math.dcos(ax), sx = Math.dsin(ax);
	const cy = Math.dcos(ay), sy = Math.dsin(ay);
	const cz = Math.dcos(az), sz = Math.dsin(az);
	/*if (!ax&&!ay&&!az) {
		return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
	}*/
	switch(ord) {
		case 'yzx':
		return new Float32Array([
		 cy*cz,		sx*sy - cx*cy*sz,		cx*sy + cy*sx*sz,	0,
		 sz,		cx*cz,                 -cz*sx,				0,
		-cz*sy,		cy*sx + cx*sy*sz,		cx*cy - sx*sy*sz,	0,
		 x,			y,						z,					1
		]);
		break;
		case 'yxz':
		return new Float32Array([
		 cy*cz + sy*sx*sz,		sy*sx*cz - cy*sz, 	 sy*cx,		0,
		 cx*sz,					cx * cz,			-sx,		0,
		 cy*sx*sz - sy*cz,		sy*sz + cy*sx*cz,	 cy*cx,		0,
		 x,						y,					 z,			1
		]);
		break;
		case 'zxy':
		return new Float32Array([
		cy*cz-sx*sy*sz, -cx*sz, sy*cz+sx*cy*sz,	0,
		cy*sz+sx*sy*cz,  cx*cz, sy*sz-sx*cy*cz,	0,
		-cx*sy, sx, cx*cy,						0,
		x,				y,		z,				1
		]);
		break;
	}
}
// function for view matrix (not used in this lab)
function createView(x1, y1, z1, x2, y2, z2, xu, yu, zu) {
	z = getnormal(x1 - x2, y1 - y2, z1 - z2) // z-axis (forward)
	x = getnormal(yu*z[2] - zu*z[1], zu*z[0] - xu*z[2], xu*z[1] - yu*z[0]) // up x z-axis
	y = getnormal(z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]) // z-axis x x-axis
	
    return new Float32Array([
        x[0], y[0], z[0], 0,
        x[1], y[1], z[1], 0,
        x[2], y[2], z[2], 0,
		// Translation
		-(x[0]*x1+x[1]*y1+x[2]*z1), -(y[0]*x1+y[1]*y1+y[2]*z1), -(z[0]*x1+z[1]*y1+z[2]*z1), 1
    ]);
}
// function for projection matrix (not used in this lab)
function createProj(fovy, aspect, near, far) {
	const f = 1.0 / Math.tan(fovy / 2);
    const ri = 1.0 / (near - far);

    return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (near + far) * ri, -1,
        0, 0, (near * far * ri) * 2, 0
    ]);
}

//sfx
const sndBwup = new Audio('bwup.mp3');
const sndKaput = new Audio('kaput.mp3');
const sndBaum = new Audio('bawm.mp3');
const sndVvv = new Audio('vvv.mp3');
const sndFloof = new Audio('floof.mp3');
const sndFwip = new Audio('fwip.wav');
const sndPaff = new Audio('paff.mp3');

//counting
var membi = 0;
const M_MAX = 128;

//WASD
var mx = 0;
var my = 0;

var shlb = 0;
var shrb = 0;
var jp = 0;
var bk = 0;
var yk = 0;
var xk = 0;

var scroll = 4;

//Arrows
var ax = 0;
var ay = 0;

var k1 = 0;
var xa = 0;

var k2 = 0;
var ya = 0;

var k3 = 0;
var za = 0;

var k4 = 0;
var k5 = 0;
var k6 = 0;
var k7 = 0;
var k8 = 0;
var k9 = 0;


//webgl canvas element
const canvas = document.getElementById("Canvas");

//get canvas to draw to
const gl = canvas.getContext("webgl2");

//enable depth testing
gl.enable(gl.DEPTH_TEST)

//enable culling
gl.enable(gl.CULL_FACE);
gl.frontFace(gl.CCW);

//enable transparency (not utilized in this program)
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

//function to handle shader creation and errors
function createShader(gl, type, source) {
	const shader = gl.createShader(type);
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		console.error("Shader compile error:", gl.getShaderInfoLog(shader));
		gl.deleteShader(shader);
		return null;
	}
	return shader;
	
}

//vertex shader source
const vSourceI = `#version 300 es
	in vec3 position;
	in vec3 color;
	in mat4 matrix;
	in mat3 shape;
	in float twist;
	uniform mat4 view;
	uniform mat4 proj;
	//in vec2 inTexCoord;
	out vec4 inColor;
	out vec2 outTexCoord;

	void main() {
		vec3 pos = position;
		vec3 norm = position;
		float d = shape[2][1]-shape[2][0];
		float s = (pos.y-shape[2][0])/(d);
		if (pos.y<=shape[2][0]) {
			pos *= shape[0];
			norm = normalize(norm / shape[0]);
		}
		else if (pos.y>shape[2][1]) {
			pos *= shape[1];
			norm = normalize(norm / shape[1]);
			pos.y += shape[2][2];
		}
		else {
			//float d = shape[2][1]-shape[2][0];
			//float s = (pos.y-shape[2][0])/(d);
			vec2 ang = pos.xy;
			vec3 warp = (shape[1] * s) + (shape[0] * (1.0-s));
			pos *= warp;
			norm /= warp;
			normalize(norm);
			ang*=(shape[0].xy-shape[1].xy);
			norm.y *= (d)/(shape[2][2]+1.0);
			normalize(norm);
			norm.y+=length(ang)/shape[2][2];
			normalize(norm);
			pos.y += s * shape[2][2];
	}
	if (twist!=0.0&&position.y<shape[2][1]) {
		float mul = 1.0;
		if (position.y > shape[2][0]) {mul = s;}
		float tr = -twist*(position.y+shape[2][0]);
		float ct = cos(tr);
		float st = sin(tr);
		pos.xz=vec2(pos.x*ct-pos.z*st,pos.x*st+pos.z*ct);
		norm.xz=vec2(norm.x*ct-norm.z*st,norm.x*st+norm.z*ct);
	}
    gl_Position = proj * view * matrix * vec4(pos, 1.0);

	vec3 viewNormal = normalize(mat3(view * matrix) * norm);
	float dis = length(gl_Position.xyz);
	float a = max(viewNormal.z, 0.0) * max(1.0-(dis*dis)/200.0,0.0);;
	float l = mix(0.15, 1.0, a);
	inColor = vec4(l * color.x, l * color.y, l * color.z, 1.0);
	//	outTexCoord = inTexCoord;
	}
	`;

const vSourceB = `#version 300 es
	in vec3 position;
	//in vec3 color;
	//in mat4 matrix;
	uniform mat4 view;
	uniform mat4 proj;
	in vec3 norm;
	in vec2 inTexCoord;
	out vec4 inColor;
	out vec2 outTexCoord;

	void main() {
		vec4 pos = view * vec4(position, 1.0);
		gl_Position = proj * pos;
		inColor = vec4((position+5.0)/10.0, 1.0);
		
		vec3 viewNormal = normalize(mat3(view) * norm);
		float d = length(pos.xyz);
		float a = max(viewNormal.z, 0.15) * max(1.0-(d*d)/200.0,0.0);
		float l = mix(0.0, 1.0, a);
		inColor = vec4(l, l, l, 1.0);
		outTexCoord = inTexCoord;
	}
	`;

//fragment shader source
const fSourceI = `#version 300 es
	precision highp float;
	in vec2 outTexCoord;
	//uniform sampler2D image;
	in vec4 inColor;
	out vec4 outColor;
 
	void main() {
		outColor = inColor; // * texture(image, outTexCoord);
	}
	`;
const fSourceB = `#version 300 es
	precision highp float;
	in vec2 outTexCoord;
	uniform sampler2D image;
	in vec4 inColor;
	out vec4 outColor;
 
	void main() {
		outColor = inColor * texture(image, outTexCoord);
	}
	`;

//creating shaders from source
const vShaderI = createShader(gl, gl.VERTEX_SHADER, vSourceI);
const vShaderB = createShader(gl, gl.VERTEX_SHADER, vSourceB);
const fShaderI = createShader(gl, gl.FRAGMENT_SHADER, fSourceI);
const fShaderB = createShader(gl, gl.FRAGMENT_SHADER, fSourceB);

//building/linking shader program
const program = gl.createProgram();
gl.attachShader(program, vShaderI);
gl.attachShader(program, fShaderI);
gl.linkProgram(program);

const program2 = gl.createProgram();
gl.attachShader(program2, vShaderB);
gl.attachShader(program2, fShaderB);
gl.linkProgram(program2);

parts=[new Array(M_MAX)]; //call length to get the number of objects to draw for an instance
// separate list (and shader) for each instance type. [member, particle, brick]

class Room {
	constructor(xw, yw, zw, links = [0, 0, 0, 0, 0, 0]) {
		this.xw=xw;
		this.yw=yw;
		this.zw=zw;
		this.data = new Uint8Array(xw * yw * zw);
		this.roomlist=links
		for(let xi=0; xi<xw; xi++) {
			for(let yi=0; yi<xw; yi++) {
				for(let zi=0; zi<xw; zi++) {
					if(xi==0||xi==(xw-1)||yi==0||yi==(yw-1)||zi==0||zi==(zw-1)) {
						this.data[xi + yi*xw + zi*xw*yw] = 3;
					}
				}
			}
		}
		this.addBlock(7,14,7,4);
		this.addBlock(8,14,7,4);
		this.addBlock(8,14,8,4);
		this.addBlock(7,14,8,4);
		this.addBlock(7,13,7,4);
		this.addBlock(8,13,7,4);
		this.addBlock(8,13,8,4);
		this.addBlock(7,13,8,4);
		this.verts=new Float32Array(xw*yw*zw*8*4);
		this.elems=new Uint16Array(xw*yw*zw*6);
		this.count=0;
		this.materialize(1);
		this.load('r111.txt');
	}
	setVerts(x, y, z, nx, ny, nz, tx, ty, vi) {
		let w=0.002;
		if (nx) {
			this.verts.set([
				x, y, z, nx, 0, 0, tx+w, ty+w,
				x, y+1, z, nx, 0, 0, tx+w, ty+0.25-w,
				x, y, z+1, nx, 0, 0, tx+0.25-w, ty+w,
				x, y+1, z+1, nx, 0, 0, tx+0.25-w, ty+0.25-w
			], vi*8);
		}
		if (ny) {
			this.verts.set([
				x, y, z, 0, ny, 0, tx+w, ty+w,
				x+1, y, z, 0, ny, 0, tx+0.25-w, ty+w,
				x, y, z+1, 0, ny, 0, tx+w, ty+0.25-w,
				x+1, y, z+1, 0, ny, 0, tx+0.25-w, ty+0.25-w
			], vi*8);
		}
		if (nz) {
			this.verts.set([
				x, y, z, 0, 0, nz, tx+w, ty+w,
				x+1, y, z, 0, 0, nz, tx+0.25-w, ty+w,
				x, y+1, z, 0, 0, nz, tx+w, ty+0.25-w,
				x+1, y+1, z, 0, 0, nz, tx+0.25-w, ty+0.25-w
			], vi*8);
		}
	}
	addBlock (x,y,z,i) {
		this.data[x+y*this.xw+z*this.xw*this.yw] = i;
	}
	materialize(skip=0) {
		this.verts.fill(0);
		this.elems.fill(0);
		this.count=0;
		let ii=0;
		for(let xi=0; xi<this.xw; xi++) {
			for(let yi=0; yi<this.yw; yi++) {
				for(let zi=0; zi<this.zw; zi++) {
					let ti=15-this.data[xi+yi*this.xw+zi*this.xw*this.yw];
					let ty=(Math.trunc(ti/4))/4;
					let tx=(ti%4)/4;
					if(xi!=0) if(this.data[xi + yi*this.xw + zi*this.xw*this.yw]!=0&&this.data[(xi-1) + yi*this.xw + zi*this.xw*this.yw]==0) {
						let xpos = xi-(this.xw/2);//this
						let ypos = yi-(this.yw/2);
						let zpos = zi-(this.zw/2);
						let vi = ii*4;
						this.setVerts(xpos,ypos,zpos,-1,0,0,tx,ty,vi);
						this.elems.set([vi+1,vi,vi+2,vi+2,vi+3,vi+1],ii*6);
						ii++;
					}
					if(yi!=0) if(this.data[xi + yi*this.xw + zi*this.xw*this.yw]!=0&&this.data[xi + (yi-1)*this.xw + zi*this.xw*this.yw]==0) {
						let ypos = yi-(this.yw/2);
						let xpos = xi-(this.xw/2);
						let zpos = zi-(this.zw/2);
						let vi = ii*4;
						this.setVerts(xpos,ypos,zpos,0,-1,0,tx,ty,vi);
						this.elems.set([vi,vi+1,vi+3,vi+3,vi+2,vi],ii*6);
						ii++;
					}
					if(zi!=0) if(this.data[xi + yi*this.xw + zi*this.xw*this.yw]!=0&&this.data[xi + yi*this.xw + (zi-1)*this.xw*this.yw]==0) {
						let zpos = zi-(this.zw/2);//this
						let xpos = xi-(this.xw/2);
						let ypos = yi-(this.yw/2);
						let vi = ii*4;
						this.setVerts(xpos,ypos,zpos,0,0,-1,tx,ty,vi);
						this.elems.set([vi+1,vi,vi+2,vi+2,vi+3,vi+1],ii*6);
						ii++;
					}
					
					if(xi!=this.xw-1) if(this.data[xi + yi*this.xw + zi*this.xw*this.yw]!=0&&this.data[(xi+1) + yi*this.xw + zi*this.xw*this.yw]==0) {
						let xpos = xi-(this.xw/2-1);//this
						let ypos = yi-(this.yw/2);
						let zpos = zi-(this.zw/2);
						let vi = ii*4;
						this.setVerts(xpos,ypos,zpos,1,0,0,tx,ty,vi);
						this.elems.set([vi,vi+1,vi+3,vi+3,vi+2,vi],ii*6);
						ii++;
					}
					if(yi!=this.yw-1) if(this.data[xi + yi*this.xw + zi*this.xw*this.yw]!=0&&this.data[xi + (yi+1)*this.xw + zi*this.xw*this.yw]==0) {
						let ypos = yi-(this.yw/2-1);
						let xpos = xi-(this.xw/2);
						let zpos = zi-(this.zw/2);
						let vi = ii*4;
						this.setVerts(xpos,ypos,zpos,0,1,0,tx,ty,vi);
						this.elems.set([vi+1,vi,vi+2,vi+2,vi+3,vi+1],ii*6);
						ii++
					}
					if(zi!=this.zw-1) if(this.data[xi + yi*this.xw + zi*this.xw*this.yw]!=0&&this.data[xi + yi*this.xw + (zi+1)*this.xw*this.yw]==0) {
						let zpos = zi-(this.zw/2-1);
						let xpos = xi-(this.xw/2);
						let ypos = yi-(this.yw/2);
						let vi = ii*4;
						this.setVerts(xpos,ypos,zpos,0,0,1,tx,ty,vi);
						this.elems.set([vi,vi+1,vi+3,vi+3,vi+2,vi],ii*6);
						ii++;
					}
				}
			}
			this.count=(ii)*6;
		}
		
		if (!skip) {
			//gl.bindVertexArray(vaob);
			gl.bindVertexArray(vaob);

			gl.bindBuffer(gl.ARRAY_BUFFER, pbb);
			gl.bufferData(gl.ARRAY_BUFFER, room.verts, gl.DYNAMIC_DRAW);
			gl.enableVertexAttribArray(posLoc2);
			gl.vertexAttribPointer(posLoc2, 3, gl.FLOAT, false, 8 * FLOAT_SIZE, 0);
			gl.enableVertexAttribArray(norLoc2);
			gl.vertexAttribPointer(norLoc2, 3, gl.FLOAT, false, 8 * FLOAT_SIZE, 3 * FLOAT_SIZE);
			gl.enableVertexAttribArray(texLoc2);
			gl.vertexAttribPointer(texLoc2, 2, gl.FLOAT, false, 8 * FLOAT_SIZE, 6 * FLOAT_SIZE);

			gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibb);
			gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, room.elems, gl.DYNAMIC_DRAW);
		}
	}
	save(filename) {
		alert('saving ' + filename);
		let entposlist=0;
		let roomlist=['room011.txt','room211.txt',0,0,0,0];
		let arr = [
			this.xw,//width
			this.yw,//height
			this.zw,//length
			Array.from(this.data, b => b.toString(16)).join(''),
			entposlist,
			roomlist
		]
		const textContent = JSON.stringify(arr); // Pretty-printed JSON
		const blob = new Blob([textContent], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);

		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		a.click();
		URL.revokeObjectURL(url);
	}
	async load(filename) {
		try {

			const response = await fetch(filename);
			if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

			const text = await response.text();
			const arr = JSON.parse(text);

			arr[3] = Uint8Array.from(arr[3], char => parseInt(char, 16));
			console.log(arr);
			this.data = arr[3];
			this.roomlist = arr[5];
			this.materialize();
			removallist = objs.slice(1);
			for (const obj of arr[4]) {
				switch(obj[0]) {
					case 'eye':
						new Eye(obj[1],obj[2],obj[3]);
					break;
					case 'turret':
					break;
					case 'biter':
					break;
					case 'spikeye':
					break;

				}
			}
			return arr;
		}	 
		catch (err) {alert('no file found:' + err);}
	}
}
class Bullet {
	constructor(x, y, z, yaw, pitch, spd, life = 60, grav = 0, fri = false) {
		sndVvv.currentTime = 0;
		sndVvv.play();
		this.x = x; this.y=y; this.z=z;
		this.yaw=yaw; this.pitch=pitch;
		this.spd=spd; this.life=life; this.grav=grav;
		this.fri = fri;
		this.memb = new Member(rotMat(this.x, this.y, this.z, 90+pitch, -yaw, 0, 'zxy'), new Float32Array([0.05, 0.05, 0.05, 0.1, 0.1, 0.1, -0.2, -0.2, 0.5]), new Float32Array([1.0,0.0,0.0]));
		this.index=objs.length;
		objs.push(this);
	}
	step() {
		let xi = -Math.dsin(this.yaw)*Math.dcos(this.pitch)*this.spd, yi = -Math.dsin(this.pitch)*this.spd, zi = -Math.dcos(this.yaw)*Math.dcos(this.pitch)*this.spd;
		this.x+=xi;
		this.y+=yi;
		this.z+=zi;
		this.life--;
		this.memb.mat = rotMat(this.x, this.y, this.z, 90+this.pitch, -this.yaw, 0, 'zxy');
		let datax=Math.trunc(this.x+room.xw/2), datay=Math.trunc(this.y+room.yw/2), dataz=Math.trunc(this.z+room.zw/2);
		if (room.data[datax + datay*room.xw + dataz*room.xw*room.yw]!=0||this.life<=0||datax==-1||datax==16||datay==-1||datay==16||dataz==-1||dataz==16) {removallist.push(this);}
		
	}
	destroy() {//note this is not to be run within step (instead add to removal list which calls this safely)
		this.memb.destroy();
		objs.splice(objs.indexOf(this),1)
	}
}
class Member {
	constructor(mat = createMat(0,0,0,1,1,1,0,0), shp = new Float32Array([1, 1, 1, 1, 1, 1, 0, 0, 0]), col = new Float32Array([1, 1, 1]), child=[]) {
		this.parent=0;
		this.mat=mat;
		this.base=new Float32Array(mat);
		this.x=mat[12];
		this.y=mat[13];
		this.z=mat[14];
		this.shp=shp;
		this.col=col;
		this.tws=new Float32Array([0.0]);
		this.child=child;
		for(const ci in child) child[ci].parent=this;
		let count=0;
		for (var mi of parts[0]) {
			if (mi==undefined) {this.index=count; parts[0][count]=this; break;}
			this.index=mi;
			count++;
		}
		if (count==M_MAX) {alert('no more space!');}
		shpDat.set(shp, this.index*9);
		//gl.bindBuffer(gl.ARRAY_BUFFER, sb);
		//gl.bufferSubData(gl.ARRAY_BUFFER, this.index*4*9, shp);

		//gl.bindBuffer(gl.ARRAY_BUFFER, cb);
		//gl.bufferSubData(gl.ARRAY_BUFFER, this.index*4*3, col);

	}
	mult() {
		for(let i=0; i<this.child.length; i++) { // update each child's matrix
			this.child[i].mat.set(mult4(this.mat, this.child[i].base));
			this.child[i].mult() //go through each child's child
		}
		//matDat.set(this.mat, this.index*16);
		//gl.bindBuffer(gl.ARRAY_BUFFER, sb);
		//gl.bufferSubData(gl.ARRAY_BUFFER, this.index*4*16, this.mat);
	}
	destroy() {
		gl.useProgram(program);
		matDat.set(new Float32Array(16), this.index*16);
		shpDat.set(new Float32Array(9), this.index*9);
		colDat.set(new Float32Array(3), this.index*3);
		twsDat.set(new Float32Array(1), this.index);
		parts[0][this.index]=undefined;
		if (this.parent) {this.parent.child.splice(this.parent.child.indexOf(this),1)}
		for (const ch of this.child) {ch.destroy()}
	}
}
class Player {
	constructor(x, y, z) {
		this.atk_cool=0;
		this.ow_cool=0;
		this.jumpmeter;
		this.flip=0;
		this.lastvm=0;
		this.lastva=0;
		this.canjump=false;
		this.count=0;
		this.speed=0;
		this.speed2=0;
		this.x=x;
		this.y=y;
		this.z=z;

		this.vx=0;
		this.vy=0;
		this.vz=0;

		this.ya=0;
		this.vya=0;
		let white = new Float32Array([1,1,1]);
		let ltgry = new Float32Array([0.75,0.75,0.75]);
		let graey = new Float32Array([0.5,0.5,0.5]);
		let dkgry = new Float32Array([0.25,0.25,0.25]);
		let black = new Float32Array([0,0,0]);
						this.lhand = new Member(matTrans(0,0.2,0), new Float32Array([0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0, 0, 0]));
					this.llarm = new Member(matTrans(0,0.15,0), new Float32Array([0.05, 0.05, 0.05, 0.08, 0.08, 0.08, -0.2, 0.2, 0.15]), ltgry, [this.lhand]);
				this.ularm = new Member(createMat(-0.12,0.0,0,1,1,1,Math.PI/12,0), new Float32Array([0.04, 0.04, 0.04, 0.05, 0.05, 0.05, -0.2, 0.2, 0.15]), ltgry, [this.llarm]);

						this.rhand = new Member(matTrans(0,0.2,0), new Float32Array([0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0, 0, 0]));
					this.lrarm = new Member(matTrans(0,0.15,0), new Float32Array([0.05, 0.05, 0.05, 0.08, 0.08, 0.08, -0.2, 0.2, 0.15]), ltgry, [this.rhand]);
				this.urarm = new Member(createMat(0.12,0.0,0,1,1,1,-Math.PI/12,0), new Float32Array([0.04, 0.04, 0.04, 0.05, 0.05, 0.05, -0.2, 0.2, 0.15]), ltgry, [this.lrarm]);

					this.hair = new Member(matRotx(0,-0.02,0.0,-60), new Float32Array([0.11, 0.11, 0.11, 0.2, 0.05, 0.05, 0.0, 0.2, 0.3]), dkgry);
				this.head = new Member(matRotx(0,-0.20,-0.02,30), new Float32Array([0.1, 0.1, 0.1, 0.07, 0.07, 0.05, 0.0, 1, 0.07]), white, [this.hair]);
			this.chest = new Member(matTrans(0,-0.05,0), new Float32Array([0.18, 0.1, 0.1, 0.07, 0.07, 0.05, 0.0, 1, 0.1]), graey, [this.ularm, this.urarm, this.head]);
			
					this.lfoot = new Member(matRotx(0,0.25,0,80), new Float32Array([0.03, 0.04, 0.04, 0.04, 0.04, 0.02, 0.0, 0.2, 0.07]));
				this.llleg = new Member(matTrans(0,0.25,0), new Float32Array([0.05, 0.05, 0.05, 0.03, 0.04, 0.04, -0.2, 0.2, 0.25]), white, [this.lfoot]);
			this.ulleg = new Member(matTrans(-0.06,0.2,0), new Float32Array([0.05, 0.05, 0.05, 0.08, 0.08, 0.08, -0.2, 0.2, 0.25]), dkgry, [this.llleg]);

					this.rfoot = new Member(matRotx(0,0.25,0,80), new Float32Array([0.03, 0.04, 0.04, 0.04, 0.04, 0.02, 0.0, 0.2, 0.07]));
				this.lrleg = new Member(matTrans(0,0.25,0), new Float32Array([0.05, 0.05, 0.05, 0.03, 0.04, 0.04, -0.2, 0.2, 0.25]), white, [this.rfoot]);
			this.urleg = new Member(matTrans(0.06,0.2,0), new Float32Array([0.05, 0.05, 0.05, 0.08, 0.08, 0.08, -0.2, 0.2, 0.25]), dkgry, [this.lrleg]);
			
		this.body = new Member(createMat(x,y-0.73,z,1,1,1,0,0), new Float32Array([0.10, 0.05, 0.05, 0.15, 0.05, 0.10, -0.4, 0.4, 0.2]), graey, [this.ulleg, this.urleg, this.chest]);
	}
	step() {
		//let mx=1;
		//this.speed = Math.hypot(this.vx+this.vy);
		//this.speed=(my+this.speed*5) / 6;
		if (this.canjump) {
			this.vx = ((mx*-Math.dcos(xa)+my*Math.dsin(xa))*0.1+this.vx*5) / 6;
			this.vz = ((my*Math.dcos(xa)+mx*Math.dsin(xa))*0.1+this.vz*5) / 6;
			this.speed = -Math.hypot(this.vx,this.vz)*10;
			//this.vx = this.speed*0.1*-Math.dsin(mx);
			//this.vz = this.speed*0.1*Math.dcos(this.ya);
		}
		else {
			this.vx += 0.0025*(mx*-Math.dcos(xa)+my*Math.dsin(xa))-this.vx*0.001;
			this.vz += 0.0025*(my*Math.dcos(xa)+mx*Math.dsin(xa))-this.vz*0.001;
			this.speed=-1;
		}
		this.lastva=(this.ya+5*this.lastva)/6;
		this.ya=180*Math.atan2(this.vx,-this.vz)/Math.PI;
		let sp = Math.min(Math.abs(this.speed),1);
		if (sp>100) {norm=getnormal(this.vx,this.vy,this.vz); this.vx=norm[0]; this.vy=norm[1]; this.vz=norm[2];}

		if (this.jumpmeter<=0) this.vy += 0.01 - this.canjump*jp*0.16;
		if (this.canjump&&jp) {this.canjump=false; this.count=this.count%360; sndFwip.play(); this.jumpmeter=10;}
		if (jp) this.jumpmeter-=1;
		else this.jumpmeter=0;

		let cn = Math.round(Math.max(sp/5,1)); //number of checks
		for (let i=1; i<=cn; i++) {
			if (this.check(this.x, this.y+this.vy*i/cn, this.z)) {if (this.vy) this.canjump=false;}
			if (!this.check(this.x+this.vx*i/cn, this.y, this.z)) this.vx=0;
			if (!this.check(this.x+this.vx, this.y, this.z+this.vz*i/cn)) this.vz=0;
			this.x+=this.vx/cn; this.y+=this.vy/cn; this.z+=this.vz/cn;
		}
		
		this.count=(this.count+5+5*Math.abs(this.speed));
		if (!this.vy&&(mx||my)) {
			if (!this.stip&&this.count>180) {sndPaff.currentTime = 0; sndPaff.play(); this.stip=1;}
			if (this.stip&&this.count>360) {this.count-=360; sndPaff.currentTime = 0; sndPaff.play(); this.stip=0;}
		}
		let rot1=45*Math.dsin(this.count);
		let rot3=45*Math.dsin(this.count+90);
		let rot5=-Math.dcos(this.count*2);
		if (!this.canjump) {
			if (this.count<180) this.count=(90+this.count*3)/4+this.vy*30;
			else this.count=(270+this.count*3)/4+this.vy*30;
			}

		let tws = angDiff(this.ya+180*this.flip,-xa)*Math.PI/180
		angle.value=`${180*tws/Math.PI} | ${this.ya} | ${xa}`;
		if (Math.abs(tws)>Math.PI/2) this.flip=!this.flip;
		this.body.tws[0]=tws;
		this.body.shp[5]=0.1+Math.abs(tws/100);

		//this.hair.base=matRotx(this.hair.x,this.hair.y,this.hair.z,sp*rot5*2+Math.min(this.speed-this.vy*5,0.5)*30-60);
		this.hair.base=rotMat(this.hair.x,this.hair.y,this.hair.z,sp*rot5*2+Math.min(this.speed-this.vy*5,0.5)*30-60,0,0,'zxy');
		if (this.lastvm<0.01) this.lastvm=0;

		this.lastvm = (this.speed+5*this.lastvm)/6;
		this.body.mat=rotMat(this.x,this.y+sp*-rot5*0.02-0.73,this.z, (this.flip*2-1)*sp*10, this.ya+this.flip*180, 0, 'zxy');

		//this.body.shp[3]=0.15+Math.abs(tws/100);
		//gl.bindBuffer(gl.ARRAY_BUFFER, twb);
		//gl.bufferSubData(gl.ARRAY_BUFFER, this.index*4, new Float32Array([ay]));
		//this.pos[1]=abs(speed)*rot5;

		//this.ulleg.pos[0]=speed*(rot1/45);
		//this.urleg.pos[0]=speed*(-rot1/45);

		this.ulleg.base=matRotx(this.ulleg.x,this.ulleg.y,this.ulleg.z,(9+rot1)*sp);
		this.urleg.base=matRotx(this.urleg.x,this.urleg.y,this.urleg.z,(9-rot1)*sp);
		//this.ulleg.rot=speed*(9+rot1);
		//this.urleg.rot=speed*(9-rot1);

		this.llleg.base=matRotx(this.llleg.x,this.llleg.y,this.llleg.z,(-45-rot3)*sp);
		this.lrleg.base=matRotx(this.lrleg.x,this.lrleg.y,this.lrleg.z,(-45+rot3)*sp);
		//this.llleg.rot=speed*(-45-rot3);
		//this.lrleg.rot=speed*(-45+rot3);

		this.chest.base=rotMat(this.chest.x,this.chest.y,this.chest.z,0,this.flip*180+(-rot1*0.5)*sp-xa-this.ya,0);
		this.head.base=rotMat(this.head.x,this.head.y,this.head.z,30,(rot1*0.5)*sp,0);
		//this.urarm.pos[0]=speed*(rot1/30);
		//this.ularm.pos[0]=speed*(-rot1/30);

		this.urarm.base=rotMat(this.urarm.x,this.urarm.y,this.urarm.z,(rot1-18)*sp,0,15.0+15.0*sp);
		this.ularm.base=rotMat(this.ularm.x,this.ularm.y,this.ularm.z,(-rot1-18)*sp,0,-15.0-15.0*sp);
		//this.urarm.rot=speed*(rot1-18);
		//this.ularm.rot=speed*(-rot1-18);

		this.lrarm.base=matRotx(this.lrarm.x,this.lrarm.y,this.lrarm.z,sp*(45+rot1*2/3));
		this.llarm.base=matRotx(this.llarm.x,this.llarm.y,this.llarm.z,sp*(45-rot1*2/3));
		//this.lrarm.rot=speed*(45+rot1*2/3);
		//this.llarm.rot=speed*(45-rot1*2/3);
		if (k1) {alert(`${this.x} ${this.y} ${this.z}`); k1=0;}
		if (k2) {room.addBlock(Math.trunc(this.x+room.xw/2),Math.trunc(this.y+room.yw/2-0.5)+1,Math.trunc(this.z+room.zw/2),tileSelect.value); room.materialize(); k2=false;}
		if (k3) {new Member(rotMat(this.x, this.y-0.5, this.z, 90+ya, -xa, 0, 'zxy'), new Float32Array([0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.2, 0.2, 0.5]), new Float32Array([1.0,0.0,0.0])); k3=0;}
		if (k4) {this.raycast(); k4=0; sndKaput.currentTime=0; sndKaput.play();}
		if (xk&&!this.atk_cool) {new Bullet(this.x, this.y-0.75, this.z, xa, ya, 0.25, 240, 0, true); this.atk_cool=15;}
		this.speed = -Math.hypot(this.vx,this.vz)*10;

		if (this.atk_cool) this.atk_cool--;
		if (this.ow_cool) this.ow_cool--;
	}
	raycast(type = 0) {
		let inc=0.1;
		let count=0;
		let x=this.x, y=this.y-1.0, z=this.z, xi = -Math.dsin(xa)*Math.dcos(ya)*inc, yi = -Math.dsin(ya)*inc, zi = -Math.dcos(xa)*Math.dcos(ya)*inc;
		while(count++<1000&&room.data[Math.trunc(x+room.xw/2) + Math.trunc(y+room.yw/2)*room.xw + Math.trunc(z+room.zw/2)*room.xw*room.yw]==0) {
			x+=xi; y+=yi; z+=zi;
		}
		if (tileSelect.value>0) {
			while(room.data[Math.trunc(x+room.xw/2) + Math.trunc(y+room.yw/2)*room.xw + Math.trunc(z+room.zw/2)*room.xw*room.yw]!=0) {
				x-=xi; y-=yi; z-=zi;
		}}
		//new Member(rotMat(x, y, z, 90+ya, -xa, 0, 'zxy'), new Float32Array([0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.2, 0.2, 0.5]), new Float32Array([1.0,0.0,0.0]));
		room.addBlock(Math.trunc(x+room.xw/2),Math.trunc(y+room.yw/2),Math.trunc(z+room.zw/2),tileSelect.value); room.materialize();



	}
	check(x, y, z) {
		let rx=x+room.xw/2;
		let ry=y+room.yw/2-0.5;
		let rz=z+room.zw/2;

		let dx=Math.trunc(rx);
		let dy=Math.trunc(ry);
		let dz=Math.trunc(rz);

		let rdx=rx-dx-0.5;
		let rdy=ry-dy-0.5;
		let rdz=rz-dz-0.5;

		let fx=rx%1;
		let fy=ry%1;
		let fz=rz%1;
		let sx=Math.round(fx);
		let sy=Math.round(fy);
		let sz=Math.round(fz);

		let xc=(fx>0.75||fx<0.25);
		let yc=(fy>0.5||fy<0.5);
		let zc=(fz>0.75||fz<0.25);
		let ret = true;

		vector.value=`${dx.toFixed(2)} : ${rdx.toFixed(2)} | ${dy.toFixed(2)} : ${rdy.toFixed(2)} | ${dz.toFixed(2)} : ${rdz.toFixed(2)}`;
		//alert(`index: ${dx+dy*room.xw+dz*room.xw*room.zw} x: ${dx} y: ${dy} z: ${dz}`);

		//Check sides
		if (yc) {
			if (room.data[dx+(dy-1+2*sy)*room.xw+dz*room.xw*room.zw]) {this.vy=0; if (!this.canjump) {sndFloof.play()}; this.canjump=true; this.y=dy-room.yw/2+1;}
			//Check edge (xy)
			if (yc&&Math.hypot(rdx,rdy-0.25+sy*0.5)<0.25) {
				if (room.data[(dx-1+2*sx)+(dy-1+2*sy)*room.xw+dz*room.xw*room.zw]) {this.getTanVel(0.5-fx,0.5-fy,0);}
				//Check corner (xyz)
				if (Math.hypot(rdx,rdy-0.25+sy*0.5,rdz)<0.25) {
					if (room.data[(dx-1+2*sx)+(dy-1+2*sy)*room.xw+(dz-1+2*sz)*room.xw*room.zw]) {this.getTanVel(0.5-fx,0.5-fy,0.5-fz);}
				}
			}
			//check edge (yz)
			if (zc&&Math.hypot(rdy-0.25+sy*0.5,rdz)<0.25) {
				if (room.data[dx+(dy-1+2*sy)*room.xw+(dz-1+2*sz)*room.xw*room.zw]) {this.getTanVel(0,0.5-fy,0.5-fz);}
			}
		}
		// &&dz!=0&&dz!=room.xw-1
		//
		if (zc) {
			if (dz==0&&fz<0.25) {
				if (room.roomlist[4]!=0) room.load(room.roomlist[4]);
				this.z+=room.zw-1.0; return(true);
			}
			if (dz==room.xw-1&&fz>0.75) {
				if (room.roomlist[5]!=0) room.load(room.roomlist[5]);
				this.z-=room.zw-1.0; return(true);
			}
			if (room.data[dx+dy*room.xw+(dz-1+2*sz)*room.xw*room.zw]) {this.vz=0; this.z=dz-room.zw/2+0.25+0.50*sz;}
		}
		if (xc) {
			if (dx==0&&fx<0.25) {
				if (room.roomlist[0]!=0) room.load(room.roomlist[0]);
				this.x+=room.xw-1.0; return(true);
			}
			if (dx==room.xw-1&&fx>0.75) {
				if (room.roomlist[1]!=0) room.load(room.roomlist[1]);
				this.x-=room.xw-1.0; return(true);
			}
			if (room.data[(dx-1+2*sx)+dy*room.xw+dz*room.xw*room.zw]) {this.vx=0; this.x=dx-room.xw/2+0.25+0.50*sx;}
			//Check edge (xz)
			if (zc&&Math.hypot(rdx,rdz)<0.25) {
				if (room.data[(dx-1+2*sx)+dy*room.xw+(dz-1+2*sz)*room.xw*room.zw]) {this.getTanVel(0.5-fx,0,0.5-fz);}
			}
		}

		if (room.data[dx+dy*room.xw+dz*room.xw*room.zw]) {return false;}
		/*let eyes = [eye1,eye2,eye3,eye4]
		let xsn = (Math.sign(this.x)>0)*1;
		let ysn = (Math.sign(this.z)>0)*2;
		let nx=this.x-eyes[xsn+ysn].x;
		let ny=this.y-eyes[xsn+ysn].y;
		let nz=this.z-eyes[xsn+ysn].z;
		//if (k3) {alert(`${xsn} | ${ysn}`);}
		if (Math.hypot(nx,ny-0.25,nz)<1.25||Math.hypot(nx,ny-0.75,nz)<1.25) {let norm=getnormal(nx,ny,nz); this.getTanVel(nx,ny,nz); this.vx=norm[0]/5+this.vx; this.vy=norm[1]/5-jp*0.1+this.vy; this.vz=norm[2]/5+this.vz; if (this.canjump) ret=false; sndBwup.play();}
		*/
		return ret;
	}
	getTanVel(nx,ny,nz) {
		let norm = getnormal(nx, ny, nz);
		let dot = this.vx * norm[0] + this.vy * norm[1] + this.vz * norm[2];
		this.vx-=dot * norm[0];
		this.vy-=dot * norm[1];
		this.vz-=dot * norm[2];
	}
}
class Eye {
	constructor(x, y, z) {
		this.ow_cool=0;
		this.bp_cool=0;
		this.x=x;
		this.y=y;
		this.z=z;
		this.ax=0;
		this.ay=0;
		let white=new Float32Array([1.0,1.0,1.0]);
		let green=new Float32Array([0.0,1.0,0.0]);
		let black=new Float32Array([0.0,0.0,0.0]);
				this.pupil=new Member(matTrans(0.275,-0.1,0), new Float32Array([0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -1, 1, 0.2]), black);
			this.iris=new Member(matTrans(0.325,0,0), new Float32Array([0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 0, 0, 0]), green, [this.pupil]);
		this.ball=new Member(matTrans(x,y,z), new Float32Array([1, 1, 1, 1, 1, 1, 0, 0, 0]), white, [this.iris]);
		this.ball.mult();
		this.index=objs.length;
		objs.push(this);
	}
	step() {
		let run=Math.hypot(player.x-this.x,player.z-this.z);
		let rize=this.y-player.y+0.5;
		this.ball.mat=rotMat(this.x,this.y,this.z,0,90-Math.atan2(player.x-this.x,player.z-this.z)/(Math.PI/180),Math.atan2(rize,run)/(Math.PI/180),'zxy');
		this.ball.mult();

		let nx=player.x-this.x;
		let ny=player.y-0.5-this.y;
		let nz=player.z-this.z;
		//if (k3) {alert(`${xsn} | ${ysn}`);}
		if ((Math.hypot(nx,ny+0.25,nz)<1.25||Math.hypot(nx,ny-0.25,nz)<1.25)&&!this.bp_cool) {let norm=getnormal(nx,ny,nz); player.getTanVel(nx,ny,nz); player.vx=norm[0]/5+player.vx; player.vy=norm[1]/5-jp*0.1+player.vy; player.vz=norm[2]/5+player.vz; sndBwup.play(); this.bp_cool=15;};
		for (let obj of objs) {
			if (obj instanceof Bullet && Math.hypot(obj.x-this.x,obj.y-this.y,obj.z-this.z)<1.00 && !this.ow_cool) {
				this.ow_cool=15; sndBaum.currentTime = 0; sndBaum.play(); removallist.push(obj);
			}
		} 
		this.ball.col=new Float32Array([1.0, 1.0-this.ow_cool/7.5, 1.0-this.ow_cool/7.5])
		if (this.bp_cool) this.bp_cool--;
		if (this.ow_cool) this.ow_cool--;
		
	}
	destroy() {//note this is not to be run within step (instead add to removal list which calls this safely)
		this.ball.destroy();
		objs.splice(objs.indexOf(this),1)
	}
}

// Using a function from this optimized icomesh library: https://github.com/mourner/icomesh?tab=ISC-1-ov-file 
// ISC License
// Copyright (c) 2019, Vladimir Agafonkin
icosphere = (order = 0) => {
  // set up a 20-triangle icosahedron
  const f = (1 + 5 ** 0.5) / 2;
  const T = 4 ** order;

  const vertices = new Float32Array((10 * T + 2) * 3);
  vertexWip = Float32Array.of(
    -1,  f,  0, 	1,  f,  0,	 	-1, -f,  0, 	 1, -f,  0, 
     0, -1,  f, 	0,  1,  f,	 	 0, -1, -f, 	 0,  1, -f, 
     f,  0, -1, 	f,  0,  1, 		-f,  0, -1, 	-f,  0,  1);
	 //alteration to rotate vertices
	 let ang =  69.0948425/2;
	 for(let i=0; i<36; i+=3) {
		let v=[vertexWip[i] * Math.dcos(ang) - vertexWip[i+1] * Math.dsin(ang),
		vertexWip[i] * Math.dsin(ang) + vertexWip[i+1] * Math.dcos(ang)]
		vertexWip.set(v,i);
	 }
  vertices.set(vertexWip);

  let triangles = Uint32Array.of(
    0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 
    11, 10, 2, 5, 11, 4, 1, 5, 9, 7, 1, 8, 10, 7, 6, 
    3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 
    9, 8, 1, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7);

  let v = 12;
  const midCache = order ? new Map() : null; // midpoint vertices cache to avoid duplicating shared vertices

  function addMidPoint(a, b) {
    const key = Math.floor((a + b) * (a + b + 1) / 2) + Math.min(a, b); // Cantor's pairing function
    let i = midCache.get(key);
    if (i !== undefined) { midCache.delete(key); return i; }
    midCache.set(key, v);
    for (let k = 0; k < 3; k++) vertices[3 * v + k] = (vertices[3 * a + k] + vertices[3 * b + k]) / 2;
    i = v++;
    return i;
  }

  let trianglesPrev = triangles;
  for (let i = 0; i < order; i++) {
    // subdivide each triangle into 4 triangles
    triangles = new Uint32Array(trianglesPrev.length * 4);
    for (let k = 0; k < trianglesPrev.length; k += 3) {
      const v1 = trianglesPrev[k + 0];
      const v2 = trianglesPrev[k + 1];
      const v3 = trianglesPrev[k + 2];
      const a = addMidPoint(v1, v2);
      const b = addMidPoint(v2, v3);
      const c = addMidPoint(v3, v1);
      let t = k * 4;
      triangles[t++] = v1; triangles[t++] = a; triangles[t++] = c;
      triangles[t++] = v2; triangles[t++] = b; triangles[t++] = a;
      triangles[t++] = v3; triangles[t++] = c; triangles[t++] = b;
      triangles[t++] = a;  triangles[t++] = b; triangles[t++] = c;
    }
    trianglesPrev = triangles;
  }
  // normalize vertices
  for (let i = 0; i < vertices.length; i += 3) {
    const m = 1 / Math.hypot(vertices[i + 0], vertices[i + 1], vertices[i + 2]);
    vertices[i + 0] *= m;
    vertices[i + 1] *= m;
    vertices[i + 2] *= m;
  }
  return [vertices, triangles];
}
///////////////////////////////////////////////////////////////////////////////////

var ico1 = icosphere(2);

//create 

//start here

const FLOAT_SIZE = Float32Array.BYTES_PER_ELEMENT;

//Setting all attribute locations
const posLoc = gl.getAttribLocation(program, 'position');
const colLoc = gl.getAttribLocation(program, 'color');
const matLoc = gl.getAttribLocation(program, 'matrix');
const shpLoc = gl.getAttribLocation(program, 'shape');
const twsLoc = gl.getAttribLocation(program, 'twist');
const viewLoc = gl.getUniformLocation(program, 'view');
const projLoc = gl.getUniformLocation(program, 'proj');
//const texLoc = gl.getAttribLocation(program, "inTexCoord");

const posLoc2 = gl.getAttribLocation(program2, 'position');
const viewLoc2 = gl.getUniformLocation(program2, 'view');
const projLoc2 = gl.getUniformLocation(program2, 'proj');
const texLoc2 = gl.getAttribLocation(program2, "inTexCoord");
const norLoc2 = gl.getAttribLocation(program2, "norm");

//alert(`pos: ${posLoc2} view: ${viewLoc2} proj ${projLoc2} tex ${texLoc2} nor ${norLoc2}`);

const iMax = M_MAX;

const matDat = new Float32Array(iMax * 16);//FIXME
const mb = gl.createBuffer();

const shpDat = new Float32Array(iMax * 9);//FIXME
const sb = gl.createBuffer();

const colDat = new Float32Array(iMax * 3);//FIXME
const cb = gl.createBuffer();

const twsDat = new Float32Array(iMax);
const twb = gl.createBuffer();
//fromhere
const verts=[ico1[0]];
const indexs=[ico1[1]];

const vao = [];
const pb = [];
const ib = [];

//instances starthere
var player = new Player(0, 0, 0);
var objs = [player];
var removallist = [];

//batch stuff
const vaob = gl.createVertexArray();
const pbb = gl.createBuffer();
const ibb = gl.createBuffer();

var room = new Room(16,16,16);

	gl.bindVertexArray(vaob);

	gl.bindBuffer(gl.ARRAY_BUFFER, pbb);
	gl.bufferData(gl.ARRAY_BUFFER, room.verts, gl.DYNAMIC_DRAW);
	gl.enableVertexAttribArray(posLoc2);
	gl.vertexAttribPointer(posLoc2, 3, gl.FLOAT, false, 8 * FLOAT_SIZE, 0);
	gl.enableVertexAttribArray(norLoc2);
	gl.vertexAttribPointer(norLoc2, 3, gl.FLOAT, false, 8 * FLOAT_SIZE, 3 * FLOAT_SIZE);
	gl.enableVertexAttribArray(texLoc2);
	gl.vertexAttribPointer(texLoc2, 3, gl.FLOAT, false, 8 * FLOAT_SIZE, 6 * FLOAT_SIZE);

	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibb);
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, room.elems, gl.DYNAMIC_DRAW);

	const texture = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

	gl.texImage2D(
		gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0,
		gl.RGBA, gl.UNSIGNED_BYTE,
		new Uint8Array([255, 255, 255, 255])
	);

	const image = new Image();
	//image.crossOrigin = "anonymous"; 
	image.src = "Tiles.png"; // Replace with your local path/PNG file
	image.onload = () => {
    	gl.bindTexture(gl.TEXTURE_2D, texture);
    	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    
    	// WebGL2 can automatically generate mipmaps for any image dimensions
    	gl.generateMipmap(gl.TEXTURE_2D);
    
    	// Trigger render after image loads
    	render();
	};
//
for (i of parts.keys()) {
// Create & bind vertex array object
vao.push(gl.createVertexArray());
gl.bindVertexArray(vao[i]);

// buffer for position data //////////////////////////////////////////////////
pb.push(gl.createBuffer());
gl.bindBuffer(gl.ARRAY_BUFFER, pb[i]);
gl.bufferData(gl.ARRAY_BUFFER, verts[i], gl.STATIC_DRAW);

ib.push(gl.createBuffer());
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[i]);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indexs[i], gl.STATIC_DRAW);

// position attribute setup
gl.enableVertexAttribArray(posLoc);
//gl.enableVertexAttribArray(colLoc);

// Position Attribute (x, y, z)
gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

// Color Attribute (R, G, B)
//gl.vertexAttribPointer(colLoc, 3, gl.FLOAT, false, 6 * FLOAT_SIZE, 3 * FLOAT_SIZE);

// buffer for matrix data (NOT USED IN THIS LAB) //////////////////////////////////////////////////
gl.bindBuffer(gl.ARRAY_BUFFER, mb);
gl.bufferData(gl.ARRAY_BUFFER, matDat.byteLength, gl.DYNAMIC_DRAW);

const bytesPerMatrix = 4 * 16;
for (let i = 0; i < 4; ++i) {
	const loc = matLoc + i;
	gl.enableVertexAttribArray(loc);
	const offset = i * 16;  // 4 floats per row, 4 bytes per float
	gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, bytesPerMatrix, offset);
	gl.vertexAttribDivisor(loc, 1);
}

gl.bindBuffer(gl.ARRAY_BUFFER, sb);
gl.bufferData(gl.ARRAY_BUFFER, shpDat.byteLength, gl.DYNAMIC_DRAW);

const bytesPerShape = 4 * 9;
for (let i = 0; i < 3; ++i) {
	const loc = shpLoc + i;
	gl.enableVertexAttribArray(loc);
	const offset = i * 12;  // 3 floats per row, 4 bytes per float
	gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, bytesPerShape, offset);
	gl.vertexAttribDivisor(loc, 1);
}

gl.bindBuffer(gl.ARRAY_BUFFER, cb);
gl.bufferData(gl.ARRAY_BUFFER, colDat.byteLength, gl.DYNAMIC_DRAW);

const bytesPerColor = 4 * 3
gl.enableVertexAttribArray(colLoc);
gl.vertexAttribPointer(colLoc, 3, gl.FLOAT, false, bytesPerColor, 0);
gl.vertexAttribDivisor(colLoc, 1);

gl.bindBuffer(gl.ARRAY_BUFFER, twb);
gl.bufferData(gl.ARRAY_BUFFER, twsDat.byteLength, gl.DYNAMIC_DRAW);

gl.enableVertexAttribArray(twsLoc);
gl.vertexAttribPointer(twsLoc, 1, gl.FLOAT, false, 0, 0);
gl.vertexAttribDivisor(twsLoc, 1);


}

gl.useProgram(program);

var m1a = 0;
var m2a = 0;
//Rendering function

let start = performance.now();
const fps = document.getElementById("fps");
let rcount = 0;
let lim = 1;
function render(time) {
	const dtime = time - start;
	start = time;
	lim = Math.round(1000/(dtime*60));
	fps.value= [1000/dtime];
	if (!(rcount%lim)) {

		for(let obj of objs) {obj.step();}
		for(let obj of removallist) {obj.destroy();}
		removallist=[];
		gamepad();
		xa+=ax;
		xa = ((((xa + 180) % 360) + 360) % 360) - 180;
		ya-=ay;
		ya=clamp(ya, -89, 89);

		//memb.mat=createMat(0, 0, 0, 1, 1, 1, m1a, 0);
		//memb.child[0].base=createMat(0, 1, 0, 1, 1, 1, m2a, 0);
		player.body.mult();
		let x = player.head.mat[12];
		let y = player.head.mat[13];
		let z = player.head.mat[14];
		let view = createView(scroll*Math.dsin(xa)*Math.dcos(ya)+x, scroll*Math.dsin(ya)+y, scroll*Math.dcos(xa)*Math.dcos(ya)+z, x, y, z, 0, -1, 0);
		let proj = createProj(Math.PI/2.0, 1.0, 0.01, 100.0)
		gl.uniformMatrix4fv(viewLoc, false, view);
		gl.uniformMatrix4fv(projLoc, false, proj);
		//gl.uniformMatrix4fv(rotxLoc, false, matRotx(ya));
		//gl.uniformMatrix4fv(rotyLoc, false, matRoty(za));
		//gl.uniformMatrix4fv(transLoc, false, matTrans(xx,yy,zz));
		//gl.uniformMatrix4fv(scaleLoc, false, matScale(xs,ys,zs));

		gl.clearColor(0.0, 0.0, 0.0, 1.0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		time *= 0.001; // seconds
	
		// Convert clip space to pixels
		gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

		//batch shader
		gl.bindVertexArray(vaob);
		gl.useProgram(program2);
		gl.uniformMatrix4fv(viewLoc2, false, view);
		gl.uniformMatrix4fv(projLoc2, false, proj);
		gl.drawElements(gl.TRIANGLES, room.elems.length, gl.UNSIGNED_SHORT, 0)

		gl.useProgram(program);
		
		//messy iterative instanced rendering code

		//iterate across different objects
		for(i in parts) {
			gl.bindVertexArray(vao[i]);

			//iterate across object instances
			for(ii in parts[i]) {
				var part=parts[i][ii];
				if (part==undefined) continue;
				//obj.step();
				matDat.set(part.mat, ii*16);
				shpDat.set(part.shp, ii*9);
				colDat.set(part.col, ii*3);
				twsDat.set(part.tws, ii);
			};
			gl.bindBuffer(gl.ARRAY_BUFFER, mb);
			gl.bufferSubData(gl.ARRAY_BUFFER, 0, matDat);

			gl.bindBuffer(gl.ARRAY_BUFFER, sb);
			gl.bufferSubData(gl.ARRAY_BUFFER, 0, shpDat);

			gl.bindBuffer(gl.ARRAY_BUFFER, cb);
			gl.bufferSubData(gl.ARRAY_BUFFER, 0, colDat);

			gl.bindBuffer(gl.ARRAY_BUFFER, twb);
			gl.bufferSubData(gl.ARRAY_BUFFER, 0, twsDat);

			gl.drawElementsInstanced(gl.TRIANGLES, indexs[0].length, gl.UNSIGNED_INT, 0, parts[0].length);
		}
	}
	if (lim!=NaN) rcount=(rcount+1) % 360;
	//gl.drawElementsInstanced(gl.TRIANGLES, indexs[0].length, gl.UNSIGNED_SHORT, 0, 1);
	requestAnimationFrame(render);
}


//1-9 controls
document.addEventListener('keydown', (event) => {
	console.log(`Key pressed: ${event.key} | Code: ${event.code}`);
	switch(event.key) {
		case '1': k1=1; break;
		case '2': k2=1; break;
		case '3': k3=1; break;
		case '4': k4=1; break;
		case '5': k5=1; break;
		case '6': k6=1; break;
		case '7': k7=1; break;
		case '8': k8=1; break;
		case '9': k9=1; alert(memb.mat); break;

		case 'W': case 'w':		if (my!=-1)	my-=1; break;
		case 'S': case 's':		if (my!=1) 	my+=1; break;
		case 'A': case 'a':		if (mx!=-1)	mx-=1; break;
		case 'D': case 'd':		if (mx!=1) 	mx+=1; break;

		case 'ArrowUp': 	if (ay!=-1)	ay-=1; break;
		case 'ArrowDown': 	if (ay!=1) 	ay+=1; break;
		case 'ArrowLeft': 	if (ax!=-1)	ax-=1; break;
		case 'ArrowRight': 	if (ax!=1) 	ax+=1; break;

		case ' ': jp=1; break;
	}
});

//control releases
document.addEventListener('keyup', (event) => {
	console.log(`Key released: ${event.key} | Code: ${event.code}`);
	switch(event.key) {
		case '1': k1=0; break;
		case '2': k2=0; break;
		case '3': k3=0; break;
		case '4': k4=0; break;
		case '5': k5=0; break;
		case '6': k6=0; break;
		case '7': k7=0; break;
		case '8': k8=0; break;
		case '9': k9=0; break;

		case 'W': case 'w':		if (my!=1) 	my+=1; break;
		case 'S': case 's':		if (my!=-1)	my-=1; break;
		case 'A': case 'a':		if (mx!=1) 	mx+=1; break;
		case 'D': case 'd':		if (mx!=-1)	mx-=1; break;

		case 'ArrowUp': 	if (ay!=1) 	ay+=1; break;
		case 'ArrowDown': 	if (ay!=-1)	ay-=1; break;
		case 'ArrowLeft': 	if (ax!=1) 	ax+=1; break;
		case 'ArrowRight': 	if (ax!=-1)	ax-=1; break;

		case ' ': jp = 0; break;
	}
});
document.addEventListener("wheel", (event) => {
	scroll= Math.max(scroll + event.deltaY*0.001,0.01);
	//alert(scroll);
});
