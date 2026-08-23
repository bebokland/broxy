import colors from "yoctocolors";
import pkg from "../../package.json" with { type: "json" };

export function displaySplashScreen() {
	const eye = colors.white(colors.bgGray(`▀`));
	const mouth = colors.black(colors.bgGray(`▂▂▂▂`));

	const bebok0 = /**/ colors.yellow(`  █    █  `);
	const bebok1 = /*  */ colors.gray(`  ██████  `);
	const bebok2 = /*  */ colors.gray(` ██${eye}██${eye}██ `);
	const bebok3 = /*  */ colors.gray(` ██${mouth}██ `);
	const bebok4 = /*  */ colors.gray(`  ██████  `);

	console.log(`
 ${bebok0} |  ${colors.green("broxy")} - ${pkg.description}
 ${bebok1} |  ${colors.gray(`v${pkg.version}`)}
 ${bebok2} |  ${colors.yellow("⚠ Warning!")}
 ${bebok3} |  The beboks are using old mining shafts to redirect the packets.
 ${bebok4} |  ${colors.blueBright("Watch your head and enjoy the ride.")}
    `);
}
