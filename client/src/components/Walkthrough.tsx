import { useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { SeverityBadge } from './SeverityBadge'
import { SignalField } from './SignalField'
import { StatusLabel } from './StatusLabel'

interface Step {
  title: string
  text: string
  visual: ReactNode
}

// The visuals show the sample files that can be downloaded on the upload page.
const STEPS: Step[] = [
  {
    title: 'Write',
    text: 'Create the advisory in an editor such as Secvisogram and export it as CSAF 2.0 JSON.',
    visual: (
      <div className="window">
        <div className="window-bar"><p>thd-sa-2026-012.json</p></div>
        <pre className="code-sample">
          {'{\n  '}<b>"document"</b>{': {\n    '}<b>"category"</b>{': '}<i>"csaf_security_advisory"</i>{',\n    '}
          <b>"csaf_version"</b>{': '}<i>"2.0"</i>{',\n    '}<b>"publisher"</b>{': {\n      '}<b>"name"</b>{': '}
          <i>"Thermo Devices AG"</i>{'\n    },\n    '}<b>"tracking"</b>{': {\n      '}<b>"id"</b>{': '}
          <i>"THD-SA-2026-012"</i>{',\n      '}<b>"status"</b>{': '}<i>"final"</i>{',\n      '}<b>"version"</b>{': '}
          <i>"1"</i>{'\n    }\n  }\n}'}
        </pre>
      </div>
    ),
  },
  {
    title: 'Upload and validate',
    text: 'advisoryo checks the document against the CSAF rules. If something is wrong, you see where and why.',
    visual: (
      <div className="window">
        <div className="window-bar"><p>invalid-thd-sa-2026-013.json</p></div>
        <div className="report-sample">
          <p className="report-title">4 problems found, nothing was published</p>
          <ul>
            <li><code>/document/tracking/version</code>The version must match the last entry of the revision history.</li>
            <li><code>/product_tree/branches/0/branches/1/branches/1/product/product_id</code>The product ID CSAFPID-0002 is defined twice.</li>
            <li><code>/vulnerabilities/0/cve</code>CVE-26-44121 is not a valid CVE ID (expected format CVE-YYYY-NNNN).</li>
            <li><code>/vulnerabilities/0/product_status/fixed/1</code>The product ID CSAFPID-0004 is not defined in the product tree.</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    title: 'Publish and find',
    text: 'A valid advisory is public right away, for people in the list and for tools as the original JSON.',
    visual: (
      <div className="window">
        <div className="window-bar"><p>THD-SA-2026-012</p></div>
        <div className="published-sample">
          <p className="published-note"><Icon name="check" /> Published and listed under Advisories</p>
          <SeverityBadge severity="high" score={8.8} />
          <p className="published-title">Missing firmware signature check in SmartHeat controller</p>
          <p className="published-meta"><code>CVE-2026-44120</code> <StatusLabel status="fixed" /></p>
        </div>
      </div>
    ),
  },
]

/** The way of an advisory in three steps; the selected step is shown next to the list. */
export function Walkthrough() {
  const [active, setActive] = useState(0)

  return (
    <div className="walkthrough">
      <ol className="walkthrough-steps">
        {STEPS.map((step, index) => (
          <li key={step.title} className={index === active ? 'is-active' : undefined}>
            <h3>
              <button type="button" aria-expanded={index === active} onClick={() => setActive(index)}>
                {step.title}
              </button>
            </h3>
            <p hidden={index !== active}>{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="stage walkthrough-stage" aria-hidden="true">
        <SignalField origin={[1, 1]} pulse={String(active)} />
        <div className="stage-content" key={active}>{STEPS[active].visual}</div>
      </div>
    </div>
  )
}
