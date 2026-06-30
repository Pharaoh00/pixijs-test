import './style.css';

import {
  Application,
  Container,
  Graphics,
  Text,
  FederatedPointerEvent,
} from 'pixi.js'

const CARD_WIDTH = 140
const CARD_HEIGHT = 200

type DragState = {
  target: Container
  offsetX: number
  offsetY: number
} | null

let dragState: DragState = null

const app = new Application()

await app.init({
  resizeTo: window,
  backgroundColor: 0x151820,
  antialias: true,
})

document.body.appendChild(app.canvas)

app.stage.eventMode = 'static'
app.stage.hitArea = app.screen

function createCard(title: string, x: number, y: number): Container {
  const card = new Container()
  card.x = x
  card.y = y
  card.eventMode = 'static'
  card.cursor = 'pointer'

  const background = new Graphics()
    .roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 16)
    .fill(0xf4ead7)

  const border = new Graphics()
    .roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 16)
    .stroke({ color: 0x2b2118, width: 4 })

  const name = new Text({
    text: title,
    style: {
      fill: 0x2b2118,
      fontSize: 20,
      fontWeight: 'bold',
    },
  })

  name.x = 16
  name.y = 16

  const costCircle = new Graphics()
    .circle(0, 0, 18)
    .fill(0x4d7cff)

  costCircle.x = CARD_WIDTH - 28
  costCircle.y = 28

  const costText = new Text({
    text: '1',
    style: {
      fill: 0xffffff,
      fontSize: 20,
      fontWeight: 'bold',
    },
  })

  costText.anchor.set(0.5)
  costText.x = costCircle.x
  costText.y = costCircle.y - 1

  const description = new Text({
    text: 'Deal 6 damage.',
    style: {
      fill: 0x2b2118,
      fontSize: 16,
      wordWrap: true,
      wordWrapWidth: CARD_WIDTH - 28,
    },
  })

  description.x = 14
  description.y = 105

  card.addChild(background, border, name, costCircle, costText, description)

  card.on('pointerdown', (event: FederatedPointerEvent) => {
    const parent = card.parent;
    if (!parent) return;

    const local = parent.toLocal(event.global);

    dragState = {
      target: card,
      offsetX: local.x - card.x,
      offsetY: local.y - card.y,
    };

    card.alpha = 0.9;
    card.scale.set(1.06);

    parent.addChild(card);
  });

  return card
}

function onPointerMove(event: FederatedPointerEvent) {
  if (!dragState) return

  const position = app.stage.toLocal(event.global)

  dragState.target.x = position.x - dragState.offsetX
  dragState.target.y = position.y - dragState.offsetY
}

function onPointerUp() {
  if (!dragState) return

  dragState.target.alpha = 1
  dragState.target.scale.set(1)

  dragState = null
}

app.stage.on('globalpointermove', onPointerMove)
app.stage.on('pointerup', onPointerUp)
app.stage.on('pointerupoutside', onPointerUp)

const cards = [
  createCard('Rock', 80, 360),
  createCard('Paper', 250, 360),
  createCard('Scissor', 420, 360),
]

app.stage.addChild(...cards)