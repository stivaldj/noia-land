import { InteriorBase } from './InteriorBase';

export class InteriorPolice extends InteriorBase {
  constructor() {
    super('InteriorPolice');
    this.title = 'Delegacia — Zero Trust';
    this.subtitle = 'ESC pra sair | gates, policies, auditoria';
  }
}

