@echo off
cd /d "%~dp0"
if not exist img mkdir img
curl -L -o img/logo.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/fb036404a3d044b8.png
curl -L -o img/hero.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/ee06381f53c08ae3.png
curl -L -o img/director.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/7b61502ad47aedb5.png
curl -L -o img/building.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/a6ae313243a069e7.png
curl -L -o img/vest.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/1a381cc817a412fd.png
curl -L -o img/kit.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/8077980c211fa905.png
curl -L -o img/helmet.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/0e2494de857963d5.png
curl -L -o img/shield.png https://www.figma.com/api/mcp/asset/2ec5e31d-1b03-4229-87ac-4ea6773675c0/be0c6fc7a1554e9d.png
curl -L -o img/about.png https://www.figma.com/api/mcp/asset/ae232242-dead-46d9-b277-c5204672018b/1877d02ced2ee8b2.png
curl -L -o img/rope.png https://www.figma.com/api/mcp/asset/d4125899-310c-44b5-b42f-566573f89a12/291ba4d6c29dfece.png
curl -L -o img/camo.png https://www.figma.com/api/mcp/asset/d4125899-310c-44b5-b42f-566573f89a12/34862e542472481b.png
pause
