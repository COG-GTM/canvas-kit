import {ExternalHyperlink} from '@workday/canvas-kit-react/button';
import {InformationHighlight} from '@workday/canvas-kit-react/information-highlight';

export const StorybookInformationHighlight = ({
  variant,
  emphasis,
  title,
  description,
  link,
  linkText,
  isExternal,
}: {
  variant?: React.ComponentProps<typeof InformationHighlight>['variant'];
  emphasis?: React.ComponentProps<typeof InformationHighlight>['emphasis'];
  title?: React.ReactNode;
  description?: React.ReactNode;
  link?: string;
  linkText?: React.ReactNode;
  isExternal?: boolean;
}) => {
  return (
    <InformationHighlight className="sb-unstyled" variant={variant} emphasis={emphasis}>
      <InformationHighlight.Icon />
      <InformationHighlight.Heading>{title}</InformationHighlight.Heading>
      <InformationHighlight.Body>{description}</InformationHighlight.Body>
      <InformationHighlight.Link {...(isExternal ? {as: ExternalHyperlink} : {})} href={link}>
        {linkText}
      </InformationHighlight.Link>
    </InformationHighlight>
  );
};
