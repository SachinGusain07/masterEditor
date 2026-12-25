// @vitest-environment jsdom
import React from "react";
import { expect, test } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { Finder } from "../app/nav";

test("search filters locally and handles no matches", () => {
  const view = render(<Finder />);
  const input = view.getByLabelText("Search tools");
  fireEvent.change(input, { target: { value: "signature" } });
  expect(view.getAllByRole("link")[0].getAttribute("href")).toBe(
    "/exam/signature-resizer",
  );
  fireEvent.change(input, { target: { value: "nonsense" } });
  expect(view.getByRole("status").textContent).toContain("No matching");
});
