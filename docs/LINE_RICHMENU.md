# DNA OS LINE Rich Menu (owner review)

Image: `public/richmenu/dna-os-line-richmenu.png` (2500 x 1686 px)
Source SVG: `public/richmenu/dna-os-line-richmenu.svg`

LINE is a presentation and transport channel only. This menu does not change
authentication, engines, databases, postback handlers, or Workspace layout.

Tap areas (3 columns x 2 rows):

| Area | Icon | Label | Action |
|---|---|---|---|
| 1 | UserRound (AccountAvatarIcon) | บัญชี | URI: `/workspace` |
| 2 | MessagesSquare | ข้อความ | URI: `/workspace` |
| 3 | Building2 | ธุรกิจ | URI: `/workspace` |
| 4 | Plug | เชื่อมต่อ / ปลั๊กอิน | URI: `/workspace/plugins` |
| 5 | Clock | ประวัติ / การใช้งาน | URI: `/workspace/usage` |

Area bounds (x, y, width, height):
- Row 1: y=0, height=843
- Row 2: y=843, height=843
- Column 1: x=0, width=833
- Column 2: x=833, width=834
- Column 3: x=1667, width=833

Notes:
- Active areas use URI actions to existing DNA OS routes. Existing app authentication and authorization remain unchanged.
- The messages tile uses one unified label for all connected channels.
- The third tile in row 2 is not a tap area.
- No Rich Menu has been published or linked.
