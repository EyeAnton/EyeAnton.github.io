import Foundation
import PDFKit
import AppKit
import CoreGraphics
let args=CommandLine.arguments
let d=PDFDocument(url:URL(fileURLWithPath:args[1]))!
let out=args[2]
let width=args.count>3 ? (Int(args[3]) ?? 1200) : 1200
for i in 1..<d.pageCount {
 let p=d.page(at:i)!,b=p.bounds(for:.mediaBox),h=Int(Double(width)*b.height/b.width)
 let c=CGContext(data:nil,width:width,height:h,bitsPerComponent:8,bytesPerRow:width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
 c.setFillColor(CGColor(gray:1,alpha:1));c.fill(CGRect(x:0,y:0,width:width,height:h));c.scaleBy(x:CGFloat(width)/b.width,y:CGFloat(h)/b.height);c.translateBy(x:-b.minX,y:-b.minY);p.draw(with:.mediaBox,to:c)
 let image=c.makeImage()!
 let rep=NSBitmapImageRep(cgImage:image)
 let data=rep.representation(using:.png,properties:[:])!
 try data.write(to:URL(fileURLWithPath:String(format:"%@/%02d.png",out,i)))
}
