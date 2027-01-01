// Amplía una imagen de 360 grados con el ampliador que ya trae macOS 26: trabaja en esta computadora, sin costo y
// sin descargar nada. Va por mosaicos encimados y la orilla izquierda continúa en la derecha.
//   swiftc -O scripts/ampliar.swift -o ampliar && ./ampliar entrada.png salida.png 4096
import Foundation
import VideoToolbox
import CoreImage
import CoreMedia
import ImageIO
import UniformTypeIdentifiers
func die(_ s: String) -> Never { FileHandle.standardError.write((s + "\n").data(using: .utf8)!); exit(1) }
let a = CommandLine.arguments
guard a.count >= 4, let ancho = Int(a[3]), let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil), let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { die("uso: ampliar entrada salida ancho") }
typealias C = VTLowLatencySuperResolutionScalerConfiguration
guard C.isSupported else { die("Esta computadora no trae el ampliador: hace falta macOS 26") }
let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!
let ci = CIContext(options: [.workingColorSpace: sRGB])
let W = img.width, H = img.height, T = 480, M = 32
let k = Int(C.supportedScaleFactors(frameWidth: T, frameHeight: T).max() ?? 2)
let conf = C(frameWidth: T, frameHeight: T, scaleFactor: Float(k))
func buffer(_ w: Int, _ h: Int, _ attrs: [String: Any]) -> CVPixelBuffer {
  var at = attrs; at[kCVPixelBufferWidthKey as String] = w; at[kCVPixelBufferHeightKey as String] = h
  let v = attrs[kCVPixelBufferPixelFormatTypeKey as String]
  let f = (v as? NSNumber)?.uint32Value ?? (v as? [NSNumber])?.first?.uint32Value ?? kCVPixelFormatType_32BGRA
  var b: CVPixelBuffer?; CVPixelBufferCreate(nil, w, h, f, at as CFDictionary, &b); return b!
}
let one = CIImage(cgImage: img)
let wide = one.transformed(by: .init(translationX: CGFloat(-W), y: 0)).composited(over: one.transformed(by: .init(translationX: CGFloat(W), y: 0))).composited(over: one).clampedToExtent()
let p = VTFrameProcessor(); try p.startSession(configuration: conf)
var out = CIImage(color: .black).cropped(to: CGRect(x: 0, y: 0, width: W * k, height: H * k))
let step = T - 2 * M
var n = 0
for y in stride(from: 0, to: H, by: step) { for x in stride(from: 0, to: W, by: step) {
  let inb = buffer(T, T, conf.sourcePixelBufferAttributes), outb = buffer(T * k, T * k, conf.destinationPixelBufferAttributes)
  let tile = wide.cropped(to: CGRect(x: x - M, y: y - M, width: T, height: T)).transformed(by: .init(translationX: CGFloat(-(x - M)), y: CGFloat(-(y - M))))
  ci.render(tile, to: inb, bounds: CGRect(x: 0, y: 0, width: T, height: T), colorSpace: sRGB)
  guard let s = VTFrameProcessorFrame(buffer: inb, presentationTimeStamp: CMTime(value: Int64(n), timescale: 30)), let d = VTFrameProcessorFrame(buffer: outb, presentationTimeStamp: CMTime(value: Int64(n), timescale: 30)) else { die("marco") }
  let sem = DispatchSemaphore(value: 0); var err: Error?
  p.process(parameters: VTLowLatencySuperResolutionScalerParameters(sourceFrame: s, destinationFrame: d)) { _, e in err = e; sem.signal() }
  sem.wait(); if let err { die("falló \(err)") }
  let r = CIImage(cvPixelBuffer: outb).cropped(to: CGRect(x: M * k, y: M * k, width: step * k, height: step * k)).transformed(by: .init(translationX: CGFloat((x - M) * k), y: CGFloat((y - M) * k)))
  let cg = ci.createCGImage(r, from: r.extent, format: .RGBA8, colorSpace: sRGB)!
  out = CIImage(cgImage: cg).transformed(by: .init(translationX: r.extent.minX, y: r.extent.minY)).composited(over: out); n += 1
} }
p.endSession()
// Se baja al tamaño final con un filtro de buena calidad.
let q = CGFloat(ancho) / CGFloat(W * k), alto = ancho / 2
let f = CIFilter(name: "CILanczosScaleTransform", parameters: [kCIInputImageKey: out.clampedToExtent(), kCIInputScaleKey: CGFloat(alto) / CGFloat(H * k), kCIInputAspectRatioKey: q / (CGFloat(alto) / CGFloat(H * k))])!
let fin = ci.createCGImage(f.outputImage!, from: CGRect(x: 0, y: 0, width: ancho, height: alto), format: .RGBA8, colorSpace: sRGB)!
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, fin, nil); CGImageDestinationFinalize(d); print("Ampliada de \(W)×\(H) a \(fin.width)×\(fin.height)")
