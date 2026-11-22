const catalog = [
  {
    "name": "HB Elektroniker",
    "products": [
      {
        "name": "AdigunSPs",
        "url": "https://adigunsps.hephzibahbehulah.com/"
      },
      {
        "name": "adigunEplanAI",
        "url": "https://adiguneplanai.hephzibahbehulah.com/"
      },
      {
        "name": "AdigunSimulator",
        "url": "https://adigunsimulator.hephzibahbehulah.com/"
      },
      {
        "name": "AdigunLightDesign",
        "url": "https://adigunlightdesign.hephzibahbehulah.com/"
      },
      {
        "name": "AdigunCabinLighting",
        "url": "https://adiguncabinlighting.hephzibahbehulah.com/studio"
      },
      {
        "name": "AdigunElectroCAD",
        "url": "https://adigunelectrocad.hephzibahbehulah.com/"
      },
      {
        "name": "AdigunPowerLab",
        "url": "https://adigunpowerlab.hephzibahbehulah.com/#POWERGRID"
      },
      {
        "name": "AdigunAiAutoCad",
        "url": "https://adigunaiautocad.hephzibahbehulah.com/"
      },
      {
        "name": "AdigunOscilloscope",
        "url": ""
      }
    ]
  },
  {
    "name": "HB Trading",
    "products": []
  },
  {
    "name": "HB Artificial Intelligence",
    "products": [
      {
        "name": "AdigunTokenCalculator",
        "url": "https://hephzibahbehulahhq.github.io/AdigunTokenCalculator/"
      },
      {
        "name": "Cyber Learning",
        "url": "https://cyber.hephzibahbehulah.com/"
      },
      {
        "name": "AdigunCyberSpace",
        "url": ""
      },
      {
        "name": "AdigunMachineLearning",
        "url": ""
      }
    ]
  },
  {
    "name": "HB Evangelist",
    "products": [
      {
        "name": "AdigunBible",
        "url": "https://adigun-bible.hephzibahbehulah.com/"
      },
      {
        "name": "Adigun-AiBible",
        "url": "https://adigun-aibible.hephzibahbehulah.com/"
      }
    ]
  },
  {
    "name": "HB Politics",
    "products": []
  },
  {
    "name": "Company tools",
    "products": [
      {
        "name": "Adigun FreeDocEditor",
        "url": "https://adigunfreedoceditor.hephzibahbehulah.com/"
      },
      {
        "name": "Adigun GamesBank",
        "url": "https://adigungamesbank.hephzibahbehulah.com/"
      }
    ]
  }
];

const stage = document.querySelector('#homeShowroom');
const list = document.querySelector('#company-products-list');
const products = catalog.flatMap(brand => brand.products);
for (const brand of catalog) {
  const group = document.createElement('section');
  const heading = document.createElement('h3');
  heading.textContent = brand.name;
  const links = document.createElement('ul');
  for (const product of brand.products) {
    const row = document.createElement('li');
    const label = document.createElement(product.url ? 'a' : 'span');
    label.textContent = product.name;
    if (product.url) label.href = product.url;
    row.append(label);
    links.append(row);
  }
  group.append(heading, links);
  list.append(group);
}
const player = window.HBShowroom.mount(stage, ['Company Opening', ...products.map(product => product.name)], {
  onExplore(name) {
    const product = products.find(item => item.name === name);
    if (product?.url) location.assign(product.url);
    else document.querySelector('#company-products').scrollIntoView();
  },
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => player.setActive(entry.isIntersecting)).observe(stage);
}
