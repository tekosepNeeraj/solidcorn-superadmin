import { trigger, transition, style, animate } from '@angular/animations';

export const routeAnimation = trigger('routeAnimation', [

  // applies animation on every route change
  transition('* <=> *', [

    // start state
    style({
      opacity: 0,
      transform: 'translateY(10px)'
    }),

    // end state
    animate('300ms ease-out', style({
      opacity: 1,
      transform: 'translateY(0)'
    }))
  ])
]);
